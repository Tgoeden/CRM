from fastapi import FastAPI, APIRouter, HTTPException, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from enum import Enum
import hashlib
import secrets
import jwt

# JWT Secret - In production, use environment variable
JWT_SECRET = os.environ.get('JWT_SECRET', secrets.token_hex(32))
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ============== ENUMS ==============

class ClientStatus(str, Enum):
    RESEARCHING = "RESEARCHING"
    SEARCHING = "SEARCHING"
    READY = "READY"

class PauseType(str, Enum):
    NONE = "NONE"
    FULL_STOP = "FULL_STOP"
    LIGHT_TOUCH = "LIGHT_TOUCH"
    TEMPORARY_HOLD = "TEMPORARY_HOLD"

class VehicleCondition(str, Enum):
    NEW = "NEW"
    USED = "USED"
    EITHER = "EITHER"

class Timeline(str, Enum):
    ASAP = "ASAP"
    WITHIN_2_WEEKS = "WITHIN_2_WEEKS"
    WITHIN_30_DAYS = "WITHIN_30_DAYS"
    ONE_TO_THREE_MONTHS = "ONE_TO_THREE_MONTHS"
    JUST_EXPLORING = "JUST_EXPLORING"


# ============== MODELS ==============

class ContactCreate(BaseModel):
    name: str
    phone: str
    email: EmailStr
    entry_path: str  # "start-my-search" or "ready-for-numbers"

class ContactUpdate(BaseModel):
    status: Optional[ClientStatus] = None
    pause_type: Optional[PauseType] = None
    pause_eta: Optional[str] = None  # ISO date string for TEMPORARY_HOLD

class Contact(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: str
    status: ClientStatus = ClientStatus.RESEARCHING
    crm_tag: str = "early-stage"
    entry_path: str
    pause_type: PauseType = PauseType.NONE
    pause_eta: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ActivityLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contact_id: str
    action: str
    details: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EducationTopic(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    title: str
    subtitle: str
    content: str
    order: int
    icon: str


# ============== EDUCATION CONTENT (DEFAULT - Can be overridden by database) ==============

DEFAULT_EDUCATION_TOPICS = [
    {
        "id": "what-is-broker",
        "title": "What is a Car Broker?",
        "subtitle": "Your personal car buying expert",
        "content": "A car broker is your personal representative in the car buying process. Unlike salespeople who work for dealerships, I work for YOU. My job is to find exactly what you want at the best possible price, handle all negotiations, and make the process stress-free.",
        "order": 1,
        "icon": "user-check"
    },
    {
        "id": "broker-vs-dealer",
        "title": "Broker vs. Dealership",
        "subtitle": "Why skip the runaround",
        "content": "At a dealership, you're one of hundreds of customers and the salesperson's goal is to maximize dealer profit. With a broker, you get personalized attention, access to multiple dealers competing for your business, and someone negotiating in YOUR best interest—not theirs.",
        "order": 2,
        "icon": "scale"
    },
    {
        "id": "save-time-money",
        "title": "Save Time, Money & Stress",
        "subtitle": "The broker advantage",
        "content": "Stop spending weekends visiting dealership after dealership. I do the legwork—searching inventory, negotiating prices, and handling paperwork. Most clients save $2,000-$5,000 and dozens of hours. You tell me what you want, and I deliver it.",
        "order": 3,
        "icon": "clock"
    },
    {
        "id": "hidden-costs",
        "title": "Hidden Dealership Costs",
        "subtitle": "What they don't tell you",
        "content": "Dealer doc fees, add-ons you didn't ask for, inflated interest rates, unnecessary warranties—dealerships have dozens of ways to increase their profit at your expense. I know every trick and make sure you only pay for what you actually need.",
        "order": 4,
        "icon": "alert-triangle"
    },
    {
        "id": "financing-truth",
        "title": "How Financing Really Works",
        "subtitle": "Dealer markup vs. real rates",
        "content": "Dealerships often mark up your interest rate by 1-2% and pocket the difference. That can cost you thousands over the life of a loan. I help you understand your true credit position and find financing that actually works for you—not against you.",
        "order": 5,
        "icon": "percent"
    },
    {
        "id": "what-to-expect",
        "title": "Working with The VEST",
        "subtitle": "Your journey, your pace",
        "content": "Here's how it works: Tell me what you're looking for. I search, negotiate, and present options. You decide—no pressure, ever. When you're ready, I handle everything from purchase to delivery. You stay in control the entire time.",
        "order": 6,
        "icon": "road"
    },
    {
        "id": "success-stories",
        "title": "Real Client Wins",
        "subtitle": "See what's possible",
        "content": "Last month, I saved a client $4,200 on a new truck and found them 0.9% financing when the dealer offered 4.9%. Another client wanted a specific color combo—I found it three states away and had it delivered to their door. This is what I do.",
        "order": 7,
        "icon": "trophy"
    },
    {
        "id": "faq",
        "title": "Common Questions",
        "subtitle": "Everything you want to know",
        "content": "How do I get paid? Through the dealer, not you. Is there any obligation? None—you move forward only when ready. Can you find any car? New, used, or specialty—if it exists, I can find it. What if I change my mind? No problem. This is YOUR deal.",
        "order": 8,
        "icon": "help-circle"
    }
]

# Models for Education Topic CRUD
class EducationTopicCreate(BaseModel):
    id: str
    title: str
    subtitle: str
    content: str
    order: int
    icon: str = "help-circle"

class EducationTopicUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    content: Optional[str] = None
    order: Optional[int] = None
    icon: Optional[str] = None


# ============== A2 CHECKLIST MODELS ==============

class A2ChecklistCreate(BaseModel):
    contact_id: str
    # Required fields
    street_address: str
    city: str
    state: str
    zip_code: str
    vehicle_condition: VehicleCondition  # NEW, USED, EITHER
    vehicle_types: List[str]  # Car, Truck, SUV, Van, Sports Car, Luxury, Other
    budget_range: str
    payment_expectation: str  # Can be "0" but required
    money_down: str  # Can be "0" but required
    timeline: Timeline
    has_trade_in: bool
    # Trade-in details (optional, shown when has_trade_in is True)
    trade_in_year: Optional[str] = None
    trade_in_make: Optional[str] = None
    trade_in_model: Optional[str] = None
    trade_in_trim: Optional[str] = None
    trade_in_condition: Optional[str] = None
    trade_in_needs: Optional[str] = None  # Any repairs/issues needed
    trade_in_payoff: Optional[str] = None  # Estimated payoff amount
    trade_in_lender: Optional[str] = None  # Lender financed with
    # Optional fields
    specific_vehicle: Optional[str] = None
    has_preapproved_financing: Optional[bool] = None
    credit_score_range: Optional[str] = None
    special_requests: Optional[str] = None
    referral_source: Optional[str] = None
    comments: Optional[str] = None  # General comments box

class A2Checklist(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contact_id: str
    # Required fields
    street_address: str
    city: str
    state: str
    zip_code: str
    vehicle_condition: VehicleCondition
    vehicle_types: List[str]
    budget_range: str
    payment_expectation: str
    money_down: str
    timeline: Timeline
    has_trade_in: bool
    # Trade-in details (optional)
    trade_in_year: Optional[str] = None
    trade_in_make: Optional[str] = None
    trade_in_model: Optional[str] = None
    trade_in_trim: Optional[str] = None
    trade_in_condition: Optional[str] = None
    trade_in_needs: Optional[str] = None
    trade_in_payoff: Optional[str] = None
    trade_in_lender: Optional[str] = None
    # Optional fields
    specific_vehicle: Optional[str] = None
    has_preapproved_financing: Optional[bool] = None
    credit_score_range: Optional[str] = None
    special_requests: Optional[str] = None
    referral_source: Optional[str] = None
    comments: Optional[str] = None
    # Metadata
    is_complete: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BrokerTask(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contact_id: str
    title: str
    description: Optional[str] = None
    task_type: str  # "A2_REVIEW", "FOLLOW_UP", "CALL_CLIENT", etc.
    priority: str = "normal"  # "low", "normal", "high", "urgent"
    status: str = "pending"  # "pending", "in_progress", "completed"
    due_date: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None


# ============== BROKER AUTHENTICATION MODELS ==============

class BrokerRole(str, Enum):
    MASTER_OWNER = "MASTER_OWNER"
    BROKER = "BROKER"

class BrokerCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None

class BrokerLogin(BaseModel):
    email: EmailStr
    password: str

class BrokerUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: Optional[str] = None
    role: BrokerRole = BrokerRole.BROKER
    is_active: bool = True
    created_by: Optional[str] = None  # Master owner who created this broker
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_login: Optional[datetime] = None

class BrokerResponse(BaseModel):
    id: str
    name: str
    email: str
    phone: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    broker: BrokerResponse


# ============== HELPER FUNCTIONS ==============

def get_crm_tag(status: ClientStatus) -> str:
    tags = {
        ClientStatus.RESEARCHING: "early-stage",
        ClientStatus.SEARCHING: "active-buyer",
        ClientStatus.READY: "hot-lead"
    }
    return tags.get(status, "early-stage")

def hash_password(password: str) -> str:
    """Hash password with salt"""
    salt = secrets.token_hex(16)
    hashed = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
    return f"{salt}:{hashed.hex()}"

def verify_password(password: str, hashed: str) -> bool:
    """Verify password against hash"""
    try:
        salt, stored_hash = hashed.split(':')
        new_hash = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
        return new_hash.hex() == stored_hash
    except:
        return False

def create_jwt_token(broker_id: str, role: str) -> str:
    """Create JWT token for broker"""
    payload = {
        "broker_id": broker_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS),
        "iat": datetime.now(timezone.utc)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt_token(token: str) -> Optional[dict]:
    """Verify and decode JWT token"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

async def get_current_broker(authorization: str = None) -> Optional[dict]:
    """Get current broker from Authorization header"""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    
    token = authorization.replace("Bearer ", "")
    payload = verify_jwt_token(token)
    
    if not payload:
        return None
    
    broker = await db.brokers.find_one({"id": payload["broker_id"]}, {"_id": 0})
    if not broker or not broker.get("is_active"):
        return None
    
    return broker

def get_status_from_entry_path(entry_path: str) -> ClientStatus:
    paths = {
        "just-researching": ClientStatus.RESEARCHING,
        "start-my-search": ClientStatus.SEARCHING,
        "ready-for-numbers": ClientStatus.READY
    }
    return paths.get(entry_path, ClientStatus.RESEARCHING)

async def log_activity(contact_id: str, action: str, details: str = None):
    activity = ActivityLog(
        contact_id=contact_id,
        action=action,
        details=details
    )
    doc = activity.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.activity_logs.insert_one(doc)


# ============== API ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "The VEST API - Built by InVested Partners"}

# Education Topics - Now database-backed with CRUD
@api_router.get("/education", response_model=List[EducationTopic])
async def get_education_topics():
    """Get all education topics for Just Researching flow"""
    # Check database first
    db_topics = await db.education_topics.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    
    if db_topics:
        return db_topics
    
    # If no topics in database, seed with defaults and return them
    for topic in DEFAULT_EDUCATION_TOPICS:
        await db.education_topics.update_one(
            {"id": topic["id"]},
            {"$set": topic},
            upsert=True
        )
    
    return DEFAULT_EDUCATION_TOPICS

@api_router.get("/education/{topic_id}", response_model=EducationTopic)
async def get_education_topic(topic_id: str):
    """Get a specific education topic"""
    topic = await db.education_topics.find_one({"id": topic_id}, {"_id": 0})
    if topic:
        return topic
    
    # Check defaults
    for t in DEFAULT_EDUCATION_TOPICS:
        if t["id"] == topic_id:
            return t
    
    raise HTTPException(status_code=404, detail="Topic not found")

@api_router.post("/education", response_model=EducationTopic)
async def create_education_topic(input: EducationTopicCreate):
    """Create a new education topic (Broker admin)"""
    # Check if topic with same ID exists
    existing = await db.education_topics.find_one({"id": input.id})
    if existing:
        raise HTTPException(status_code=400, detail="Topic with this ID already exists")
    
    topic = input.model_dump()
    await db.education_topics.insert_one(topic)
    
    return topic

@api_router.patch("/education/{topic_id}", response_model=EducationTopic)
async def update_education_topic(topic_id: str, input: EducationTopicUpdate):
    """Update an education topic (Broker admin)"""
    topic = await db.education_topics.find_one({"id": topic_id}, {"_id": 0})
    
    if not topic:
        # Check if it's a default topic, if so seed it first
        default_topic = None
        for t in DEFAULT_EDUCATION_TOPICS:
            if t["id"] == topic_id:
                default_topic = t
                break
        
        if default_topic:
            await db.education_topics.insert_one(default_topic)
            topic = default_topic
        else:
            raise HTTPException(status_code=404, detail="Topic not found")
    
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    
    if update_data:
        await db.education_topics.update_one(
            {"id": topic_id},
            {"$set": update_data}
        )
    
    updated = await db.education_topics.find_one({"id": topic_id}, {"_id": 0})
    return updated

@api_router.delete("/education/{topic_id}")
async def delete_education_topic(topic_id: str):
    """Delete an education topic (Broker admin)"""
    result = await db.education_topics.delete_one({"id": topic_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    return {"message": f"Topic {topic_id} deleted"}


# ============== A2 CHECKLIST ROUTES ==============

@api_router.post("/checklist", response_model=A2Checklist)
async def create_a2_checklist(input: A2ChecklistCreate):
    """Submit A2 Checklist - creates checklist, updates contact status, creates broker task"""
    
    # Verify contact exists
    contact = await db.contacts.find_one({"id": input.contact_id}, {"_id": 0})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    # Check if checklist already exists for this contact
    existing = await db.checklists.find_one({"contact_id": input.contact_id}, {"_id": 0})
    if existing:
        # Update existing checklist
        update_data = input.model_dump()
        update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
        update_data["is_complete"] = True
        
        await db.checklists.update_one(
            {"contact_id": input.contact_id},
            {"$set": update_data}
        )
        
        updated = await db.checklists.find_one({"contact_id": input.contact_id}, {"_id": 0})
        await log_activity(input.contact_id, "A2_CHECKLIST_UPDATED", "A2 Checklist updated")
        
        return A2Checklist(**updated)
    
    # Create new checklist
    checklist = A2Checklist(**input.model_dump())
    
    doc = checklist.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    doc['vehicle_condition'] = doc['vehicle_condition'].value
    doc['timeline'] = doc['timeline'].value
    
    await db.checklists.insert_one(doc)
    
    # Update contact status to READY
    await db.contacts.update_one(
        {"id": input.contact_id},
        {
            "$set": {
                "status": ClientStatus.READY.value,
                "crm_tag": "hot-lead",
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    # Create broker task
    task = BrokerTask(
        contact_id=input.contact_id,
        title=f"Review A2 Checklist for {contact['name']}",
        description=f"Client has completed their A2 Checklist and is ready for numbers. Vehicle interest: {input.vehicle_condition.value}, Timeline: {input.timeline.value}",
        task_type="A2_REVIEW",
        priority="high"
    )
    
    task_doc = task.model_dump()
    task_doc['created_at'] = task_doc['created_at'].isoformat()
    if task_doc.get('completed_at'):
        task_doc['completed_at'] = task_doc['completed_at'].isoformat()
    
    await db.broker_tasks.insert_one(task_doc)
    
    # Log activities
    await log_activity(input.contact_id, "A2_CHECKLIST_COMPLETED", "A2 Checklist submitted")
    await log_activity(input.contact_id, "STATUS_ADVANCED", "Advanced to READY status")
    await log_activity(input.contact_id, "TASK_CREATED", f"Task created: Review A2 Checklist")
    
    return checklist

@api_router.get("/checklist/{contact_id}", response_model=A2Checklist)
async def get_a2_checklist(contact_id: str):
    """Get A2 Checklist for a contact"""
    checklist = await db.checklists.find_one({"contact_id": contact_id}, {"_id": 0})
    
    if not checklist:
        raise HTTPException(status_code=404, detail="Checklist not found")
    
    return A2Checklist(**checklist)


# ============== BROKER TASKS ROUTES ==============

@api_router.get("/tasks", response_model=List[BrokerTask])
async def get_broker_tasks(status: Optional[str] = None):
    """Get all broker tasks, optionally filtered by status"""
    query = {}
    if status:
        query["status"] = status
    
    tasks = await db.broker_tasks.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    result = []
    for task in tasks:
        if isinstance(task.get('created_at'), str):
            task['created_at'] = datetime.fromisoformat(task['created_at'])
        if task.get('completed_at') and isinstance(task['completed_at'], str):
            task['completed_at'] = datetime.fromisoformat(task['completed_at'])
        result.append(BrokerTask(**task))
    
    return result

@api_router.patch("/tasks/{task_id}")
async def update_broker_task(task_id: str, status: str):
    """Update broker task status"""
    task = await db.broker_tasks.find_one({"id": task_id}, {"_id": 0})
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_data = {"status": status}
    if status == "completed":
        update_data["completed_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.broker_tasks.update_one({"id": task_id}, {"$set": update_data})
    
    return {"message": f"Task updated to {status}"}


# ============== BROKER AUTHENTICATION ROUTES ==============

@api_router.post("/auth/setup-master", response_model=TokenResponse)
async def setup_master_owner(input: BrokerCreate):
    """One-time setup for master owner - only works if no master exists"""
    # Check if master owner already exists
    existing_master = await db.brokers.find_one({"role": BrokerRole.MASTER_OWNER.value}, {"_id": 0})
    if existing_master:
        raise HTTPException(status_code=400, detail="Master owner already exists. Use login instead.")
    
    # Create master owner
    broker = BrokerUser(
        name=input.name,
        email=input.email,
        phone=input.phone,
        role=BrokerRole.MASTER_OWNER
    )
    
    doc = broker.model_dump()
    doc['password_hash'] = hash_password(input.password)
    doc['created_at'] = doc['created_at'].isoformat()
    doc['role'] = doc['role'].value
    
    await db.brokers.insert_one(doc)
    
    # Create token
    token = create_jwt_token(broker.id, broker.role.value)
    
    return TokenResponse(
        access_token=token,
        broker=BrokerResponse(
            id=broker.id,
            name=broker.name,
            email=broker.email,
            phone=broker.phone,
            role=broker.role.value,
            is_active=broker.is_active,
            created_at=broker.created_at
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def broker_login(input: BrokerLogin):
    """Broker login"""
    broker = await db.brokers.find_one({"email": input.email}, {"_id": 0})
    
    if not broker:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(input.password, broker.get('password_hash', '')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not broker.get('is_active'):
        raise HTTPException(status_code=401, detail="Account is deactivated")
    
    # Update last login
    await db.brokers.update_one(
        {"id": broker["id"]},
        {"$set": {"last_login": datetime.now(timezone.utc).isoformat()}}
    )
    
    # Create token
    token = create_jwt_token(broker["id"], broker["role"])
    
    if isinstance(broker.get('created_at'), str):
        broker['created_at'] = datetime.fromisoformat(broker['created_at'])
    
    return TokenResponse(
        access_token=token,
        broker=BrokerResponse(
            id=broker["id"],
            name=broker["name"],
            email=broker["email"],
            phone=broker.get("phone"),
            role=broker["role"],
            is_active=broker["is_active"],
            created_at=broker["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=BrokerResponse)
async def get_current_broker_info(authorization: str = None):
    """Get current logged in broker info"""
    from fastapi import Header
    
@api_router.get("/auth/verify")
async def verify_token(authorization: Optional[str] = Header(None)):
    """Verify if token is valid"""
    if not authorization:
        raise HTTPException(status_code=401, detail="No authorization header")
    
    broker = await get_current_broker(authorization)
    if not broker:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    if isinstance(broker.get('created_at'), str):
        broker['created_at'] = datetime.fromisoformat(broker['created_at'])
    
    return BrokerResponse(
        id=broker["id"],
        name=broker["name"],
        email=broker["email"],
        phone=broker.get("phone"),
        role=broker["role"],
        is_active=broker["is_active"],
        created_at=broker["created_at"]
    )

@api_router.post("/auth/create-broker", response_model=BrokerResponse)
async def create_broker(input: BrokerCreate, authorization: Optional[str] = Header(None)):
    """Create a new broker (Master owner only)"""
    current_broker = await get_current_broker(authorization)
    
    if not current_broker or current_broker.get("role") != BrokerRole.MASTER_OWNER.value:
        raise HTTPException(status_code=403, detail="Only master owner can create brokers")
    
    # Check if email already exists
    existing = await db.brokers.find_one({"email": input.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create broker
    broker = BrokerUser(
        name=input.name,
        email=input.email,
        phone=input.phone,
        role=BrokerRole.BROKER,
        created_by=current_broker["id"]
    )
    
    doc = broker.model_dump()
    doc['password_hash'] = hash_password(input.password)
    doc['created_at'] = doc['created_at'].isoformat()
    doc['role'] = doc['role'].value
    
    await db.brokers.insert_one(doc)
    
    return BrokerResponse(
        id=broker.id,
        name=broker.name,
        email=broker.email,
        phone=broker.phone,
        role=broker.role.value,
        is_active=broker.is_active,
        created_at=broker.created_at
    )

@api_router.get("/auth/brokers", response_model=List[BrokerResponse])
async def get_all_brokers(authorization: Optional[str] = Header(None)):
    """Get all brokers (Master owner only)"""
    current_broker = await get_current_broker(authorization)
    
    if not current_broker or current_broker.get("role") != BrokerRole.MASTER_OWNER.value:
        raise HTTPException(status_code=403, detail="Only master owner can view all brokers")
    
    brokers = await db.brokers.find({}, {"_id": 0, "password_hash": 0}).to_list(100)
    
    result = []
    for b in brokers:
        if isinstance(b.get('created_at'), str):
            b['created_at'] = datetime.fromisoformat(b['created_at'])
        result.append(BrokerResponse(**b))
    
    return result

@api_router.patch("/auth/brokers/{broker_id}/toggle")
async def toggle_broker_status(broker_id: str, authorization: Optional[str] = Header(None)):
    """Activate/deactivate a broker (Master owner only)"""
    current_broker = await get_current_broker(authorization)
    
    if not current_broker or current_broker.get("role") != BrokerRole.MASTER_OWNER.value:
        raise HTTPException(status_code=403, detail="Only master owner can manage brokers")
    
    broker = await db.brokers.find_one({"id": broker_id}, {"_id": 0})
    if not broker:
        raise HTTPException(status_code=404, detail="Broker not found")
    
    # Can't deactivate master owner
    if broker.get("role") == BrokerRole.MASTER_OWNER.value:
        raise HTTPException(status_code=400, detail="Cannot deactivate master owner")
    
    new_status = not broker.get("is_active", True)
    await db.brokers.update_one({"id": broker_id}, {"$set": {"is_active": new_status}})
    
    return {"message": f"Broker {'activated' if new_status else 'deactivated'}", "is_active": new_status}

@api_router.get("/auth/check-master")
async def check_master_exists():
    """Check if master owner exists (for initial setup)"""
    existing_master = await db.brokers.find_one({"role": BrokerRole.MASTER_OWNER.value}, {"_id": 0})
    return {"master_exists": existing_master is not None}

# Contacts
@api_router.get("/contacts", response_model=List[Contact])
async def get_all_contacts():
    """Get all contacts for CRM dashboard"""
    contacts = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    
    result = []
    for contact in contacts:
        if isinstance(contact.get('created_at'), str):
            contact['created_at'] = datetime.fromisoformat(contact['created_at'])
        if isinstance(contact.get('updated_at'), str):
            contact['updated_at'] = datetime.fromisoformat(contact['updated_at'])
        result.append(Contact(**contact))
    
    return result

@api_router.post("/contacts", response_model=Contact)
async def create_contact(input: ContactCreate):
    """Create a new contact when client enters Start My Search or Ready for Numbers"""
    
    # Check if contact with same email already exists
    existing = await db.contacts.find_one({"email": input.email}, {"_id": 0})
    if existing:
        # Update existing contact's status if they're progressing forward
        new_status = get_status_from_entry_path(input.entry_path)
        current_status = ClientStatus(existing.get("status", "RESEARCHING"))
        
        # Only allow forward progression
        status_order = [ClientStatus.RESEARCHING, ClientStatus.SEARCHING, ClientStatus.READY]
        if status_order.index(new_status) > status_order.index(current_status):
            await db.contacts.update_one(
                {"email": input.email},
                {
                    "$set": {
                        "status": new_status.value,
                        "crm_tag": get_crm_tag(new_status),
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }
                }
            )
            await log_activity(existing["id"], "STATUS_ADVANCED", f"Advanced to {new_status.value}")
        
        # Return existing contact
        updated = await db.contacts.find_one({"email": input.email}, {"_id": 0})
        if isinstance(updated.get('created_at'), str):
            updated['created_at'] = datetime.fromisoformat(updated['created_at'])
        if isinstance(updated.get('updated_at'), str):
            updated['updated_at'] = datetime.fromisoformat(updated['updated_at'])
        return Contact(**updated)
    
    # Create new contact
    status = get_status_from_entry_path(input.entry_path)
    contact = Contact(
        name=input.name,
        phone=input.phone,
        email=input.email,
        status=status,
        crm_tag=get_crm_tag(status),
        entry_path=input.entry_path
    )
    
    doc = contact.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.contacts.insert_one(doc)
    await log_activity(contact.id, "CONTACT_CREATED", f"Entry path: {input.entry_path}")
    
    return contact

@api_router.get("/contacts/{contact_id}", response_model=Contact)
async def get_contact(contact_id: str):
    """Get a specific contact"""
    contact = await db.contacts.find_one({"id": contact_id}, {"_id": 0})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    if isinstance(contact.get('created_at'), str):
        contact['created_at'] = datetime.fromisoformat(contact['created_at'])
    if isinstance(contact.get('updated_at'), str):
        contact['updated_at'] = datetime.fromisoformat(contact['updated_at'])
    
    return Contact(**contact)

@api_router.patch("/contacts/{contact_id}", response_model=Contact)
async def update_contact(contact_id: str, input: ContactUpdate):
    """Update contact status or pause settings"""
    contact = await db.contacts.find_one({"id": contact_id}, {"_id": 0})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    update_data = {"updated_at": datetime.now(timezone.utc).isoformat()}
    
    # Handle status update (only forward progression allowed)
    if input.status:
        current_status = ClientStatus(contact.get("status", "RESEARCHING"))
        status_order = [ClientStatus.RESEARCHING, ClientStatus.SEARCHING, ClientStatus.READY]
        
        if status_order.index(input.status) >= status_order.index(current_status):
            update_data["status"] = input.status.value
            update_data["crm_tag"] = get_crm_tag(input.status)
            await log_activity(contact_id, "STATUS_CHANGED", f"Changed to {input.status.value}")
    
    # Handle pause settings
    if input.pause_type is not None:
        update_data["pause_type"] = input.pause_type.value
        if input.pause_type == PauseType.NONE:
            update_data["is_active"] = True
            update_data["pause_eta"] = None
            await log_activity(contact_id, "RESUMED", "Client resumed journey")
        else:
            update_data["is_active"] = False
            await log_activity(contact_id, "PAUSED", f"Pause type: {input.pause_type.value}")
    
    if input.pause_eta:
        update_data["pause_eta"] = input.pause_eta
    
    await db.contacts.update_one({"id": contact_id}, {"$set": update_data})
    
    updated = await db.contacts.find_one({"id": contact_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    if isinstance(updated.get('updated_at'), str):
        updated['updated_at'] = datetime.fromisoformat(updated['updated_at'])
    
    return Contact(**updated)

@api_router.post("/contacts/{contact_id}/advance")
async def advance_contact_status(contact_id: str):
    """Advance contact to next status level"""
    contact = await db.contacts.find_one({"id": contact_id}, {"_id": 0})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    current_status = ClientStatus(contact.get("status", "RESEARCHING"))
    status_order = [ClientStatus.RESEARCHING, ClientStatus.SEARCHING, ClientStatus.READY]
    current_index = status_order.index(current_status)
    
    if current_index >= len(status_order) - 1:
        return {"message": "Already at maximum client-controllable status", "status": current_status.value}
    
    new_status = status_order[current_index + 1]
    
    await db.contacts.update_one(
        {"id": contact_id},
        {
            "$set": {
                "status": new_status.value,
                "crm_tag": get_crm_tag(new_status),
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    await log_activity(contact_id, "STATUS_ADVANCED", f"Advanced from {current_status.value} to {new_status.value}")
    
    return {"message": f"Advanced to {new_status.value}", "status": new_status.value}

# Activity Logs
@api_router.get("/contacts/{contact_id}/activity", response_model=List[ActivityLog])
async def get_contact_activity(contact_id: str):
    """Get activity log for a contact"""
    activities = await db.activity_logs.find({"contact_id": contact_id}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    
    for activity in activities:
        if isinstance(activity.get('timestamp'), str):
            activity['timestamp'] = datetime.fromisoformat(activity['timestamp'])
    
    return activities


# ============== COMMUNICATION MODELS ==============

class MessageType(str, Enum):
    CLIENT_MESSAGE = "CLIENT_MESSAGE"
    BROKER_RESPONSE = "BROKER_RESPONSE"

class MessageCreate(BaseModel):
    contact_id: str
    content: str

class BrokerMessageCreate(BaseModel):
    contact_id: str
    content: str

class Message(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contact_id: str
    content: str
    message_type: MessageType
    deal_stage: Optional[str] = None  # Status at time of message
    is_read: bool = False
    requires_response: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MessageResponse(BaseModel):
    id: str
    contact_id: str
    content: str
    message_type: str
    deal_stage: Optional[str] = None
    is_read: bool
    requires_response: bool
    created_at: datetime

class CallLogCreate(BaseModel):
    contact_id: str

class CallLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contact_id: str
    deal_stage: Optional[str] = None
    direction: str = "client_to_broker"
    call_completed: bool = False  # We never assume completion
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CallLogResponse(BaseModel):
    id: str
    contact_id: str
    deal_stage: Optional[str] = None
    direction: str
    call_completed: bool
    created_at: datetime

class BrokerNotification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str  # "NEW_MESSAGE", "CALL_ATTEMPT"
    contact_id: str
    contact_name: str
    message_id: Optional[str] = None
    is_read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ============== COMMUNICATION API ROUTES ==============

# Helper function to check pricing-related keywords
def is_pricing_related(content: str) -> bool:
    pricing_keywords = ['price', 'cost', 'payment', 'financing', 'rate', 'apr', 'monthly', 'down payment', 
                       'how much', 'afford', 'budget', 'deal', 'offer', 'quote', 'numbers']
    content_lower = content.lower()
    return any(keyword in content_lower for keyword in pricing_keywords)


@api_router.post("/messages", response_model=MessageResponse)
async def send_client_message(input: MessageCreate):
    """Client sends a message to Tim - logged, timestamped, immutable"""
    
    # Verify contact exists
    contact = await db.contacts.find_one({"id": input.contact_id}, {"_id": 0})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    # Get current deal stage
    deal_stage = contact.get("status", "RESEARCHING")
    
    # Check if pricing-related and prerequisites missing
    requires_checklist_redirect = False
    if is_pricing_related(input.content):
        # Check if checklist exists
        checklist = await db.checklists.find_one({"contact_id": input.contact_id}, {"_id": 0})
        if not checklist and deal_stage != "READY":
            requires_checklist_redirect = True
    
    # Create message (always logged regardless of redirect)
    message = Message(
        contact_id=input.contact_id,
        content=input.content,
        message_type=MessageType.CLIENT_MESSAGE,
        deal_stage=deal_stage,
        requires_response=not requires_checklist_redirect  # Don't require response if redirected
    )
    
    doc = message.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['message_type'] = doc['message_type'].value
    
    await db.messages.insert_one(doc)
    
    # Log activity
    await log_activity(input.contact_id, "MESSAGE_SENT", f"Client sent message to broker")
    
    # Create broker notification only if response required
    if message.requires_response:
        notification = BrokerNotification(
            type="NEW_MESSAGE",
            contact_id=input.contact_id,
            contact_name=contact.get("name", "Unknown"),
            message_id=message.id
        )
        notif_doc = notification.model_dump()
        notif_doc['created_at'] = notif_doc['created_at'].isoformat()
        await db.broker_notifications.insert_one(notif_doc)
    
    response = MessageResponse(
        id=message.id,
        contact_id=message.contact_id,
        content=message.content,
        message_type=message.message_type.value,
        deal_stage=message.deal_stage,
        is_read=message.is_read,
        requires_response=message.requires_response,
        created_at=message.created_at
    )
    
    # If requires checklist redirect, we return the message but frontend handles redirect
    if requires_checklist_redirect:
        # Mark in activity that redirect was triggered
        await log_activity(input.contact_id, "CHECKLIST_REDIRECT", "Pricing question requires checklist completion first")
    
    return response


@api_router.post("/messages/broker", response_model=MessageResponse)
async def send_broker_response(input: BrokerMessageCreate, authorization: Optional[str] = Header(None)):
    """Broker responds to a client - logged, timestamped, immutable, does NOT advance deal"""
    
    # Verify broker is authenticated
    broker = await get_current_broker(authorization)
    if not broker:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    # Verify contact exists
    contact = await db.contacts.find_one({"id": input.contact_id}, {"_id": 0})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    # Get current deal stage
    deal_stage = contact.get("status", "RESEARCHING")
    
    # Create broker response message
    message = Message(
        contact_id=input.contact_id,
        content=input.content,
        message_type=MessageType.BROKER_RESPONSE,
        deal_stage=deal_stage,
        is_read=False,
        requires_response=False  # Broker responses don't require response
    )
    
    doc = message.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['message_type'] = doc['message_type'].value
    
    await db.messages.insert_one(doc)
    
    # Log activity (does NOT advance deal stage)
    await log_activity(input.contact_id, "BROKER_RESPONSE", f"Broker responded to client")
    
    # Mark any pending client messages as read
    await db.messages.update_many(
        {"contact_id": input.contact_id, "message_type": "CLIENT_MESSAGE", "is_read": False},
        {"$set": {"is_read": True}}
    )
    
    return MessageResponse(
        id=message.id,
        contact_id=message.contact_id,
        content=message.content,
        message_type=message.message_type.value,
        deal_stage=message.deal_stage,
        is_read=message.is_read,
        requires_response=message.requires_response,
        created_at=message.created_at
    )


@api_router.get("/messages/{contact_id}", response_model=List[MessageResponse])
async def get_message_thread(contact_id: str):
    """Get full conversation thread for a contact - chronologically ordered"""
    
    messages = await db.messages.find(
        {"contact_id": contact_id}, 
        {"_id": 0}
    ).sort("created_at", 1).to_list(500)
    
    result = []
    for msg in messages:
        if isinstance(msg.get('created_at'), str):
            msg['created_at'] = datetime.fromisoformat(msg['created_at'])
        result.append(MessageResponse(**msg))
    
    return result


@api_router.get("/messages/{contact_id}/unread-count")
async def get_unread_message_count(contact_id: str):
    """Get count of unread broker responses for a client"""
    count = await db.messages.count_documents({
        "contact_id": contact_id,
        "message_type": "BROKER_RESPONSE",
        "is_read": False
    })
    return {"unread_count": count}


@api_router.patch("/messages/{message_id}/read")
async def mark_message_read(message_id: str):
    """Mark a message as read"""
    # First check if message exists
    message = await db.messages.find_one({"id": message_id})
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    
    # Update if not already read (idempotent operation)
    if not message.get("is_read", False):
        await db.messages.update_one(
            {"id": message_id},
            {"$set": {"is_read": True}}
        )
    
    return {"success": True}


@api_router.post("/calls", response_model=CallLogResponse)
async def log_call_attempt(input: CallLogCreate):
    """Log a call attempt from client to broker - does NOT assume completion"""
    
    # Verify contact exists
    contact = await db.contacts.find_one({"id": input.contact_id}, {"_id": 0})
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    # Get current deal stage
    deal_stage = contact.get("status", "RESEARCHING")
    
    # Create call log
    call_log = CallLog(
        contact_id=input.contact_id,
        deal_stage=deal_stage,
        direction="client_to_broker",
        call_completed=False  # Never assume completion
    )
    
    doc = call_log.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.call_logs.insert_one(doc)
    
    # Log activity
    await log_activity(input.contact_id, "CALL_ATTEMPTED", f"Client initiated call to broker (Stage: {deal_stage})")
    
    # Create broker notification
    notification = BrokerNotification(
        type="CALL_ATTEMPT",
        contact_id=input.contact_id,
        contact_name=contact.get("name", "Unknown")
    )
    notif_doc = notification.model_dump()
    notif_doc['created_at'] = notif_doc['created_at'].isoformat()
    await db.broker_notifications.insert_one(notif_doc)
    
    return CallLogResponse(
        id=call_log.id,
        contact_id=call_log.contact_id,
        deal_stage=call_log.deal_stage,
        direction=call_log.direction,
        call_completed=call_log.call_completed,
        created_at=call_log.created_at
    )


@api_router.get("/calls/{contact_id}", response_model=List[CallLogResponse])
async def get_call_logs(contact_id: str):
    """Get all call logs for a contact"""
    
    calls = await db.call_logs.find(
        {"contact_id": contact_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    result = []
    for call in calls:
        if isinstance(call.get('created_at'), str):
            call['created_at'] = datetime.fromisoformat(call['created_at'])
        result.append(CallLogResponse(**call))
    
    return result


# ============== BROKER NOTIFICATION ROUTES ==============

@api_router.get("/notifications")
async def get_broker_notifications(authorization: Optional[str] = Header(None), unread_only: bool = False):
    """Get broker notifications - requires authentication"""
    
    broker = await get_current_broker(authorization)
    if not broker:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    query = {}
    if unread_only:
        query["is_read"] = False
    
    notifications = await db.broker_notifications.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for notif in notifications:
        if isinstance(notif.get('created_at'), str):
            notif['created_at'] = datetime.fromisoformat(notif['created_at'])
    
    return notifications


@api_router.get("/notifications/count")
async def get_notification_count(authorization: Optional[str] = Header(None)):
    """Get count of unread notifications"""
    
    broker = await get_current_broker(authorization)
    if not broker:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    count = await db.broker_notifications.count_documents({"is_read": False})
    return {"unread_count": count}


@api_router.patch("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, authorization: Optional[str] = Header(None)):
    """Mark a notification as read"""
    
    broker = await get_current_broker(authorization)
    if not broker:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    result = await db.broker_notifications.update_one(
        {"id": notification_id},
        {"$set": {"is_read": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"success": True}


@api_router.patch("/notifications/read-all")
async def mark_all_notifications_read(authorization: Optional[str] = Header(None)):
    """Mark all notifications as read"""
    
    broker = await get_current_broker(authorization)
    if not broker:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    await db.broker_notifications.update_many(
        {"is_read": False},
        {"$set": {"is_read": True}}
    )
    
    return {"success": True}


# ============== COMMUNICATION STATS FOR CRM ==============

@api_router.get("/contacts/{contact_id}/communication-summary")
async def get_communication_summary(contact_id: str):
    """Get communication summary for a contact - for CRM dashboard"""
    
    # Count messages
    total_messages = await db.messages.count_documents({"contact_id": contact_id})
    client_messages = await db.messages.count_documents({"contact_id": contact_id, "message_type": "CLIENT_MESSAGE"})
    broker_responses = await db.messages.count_documents({"contact_id": contact_id, "message_type": "BROKER_RESPONSE"})
    unread_client_messages = await db.messages.count_documents({
        "contact_id": contact_id, 
        "message_type": "CLIENT_MESSAGE",
        "is_read": False
    })
    
    # Count calls
    total_calls = await db.call_logs.count_documents({"contact_id": contact_id})
    
    # Get last message
    last_message = await db.messages.find_one(
        {"contact_id": contact_id},
        {"_id": 0},
        sort=[("created_at", -1)]
    )
    
    if last_message and isinstance(last_message.get('created_at'), str):
        last_message['created_at'] = datetime.fromisoformat(last_message['created_at'])
    
    return {
        "total_messages": total_messages,
        "client_messages": client_messages,
        "broker_responses": broker_responses,
        "unread_client_messages": unread_client_messages,
        "total_calls": total_calls,
        "last_message": last_message,
        "has_pending_response": unread_client_messages > 0
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
