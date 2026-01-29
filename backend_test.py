import requests
import sys
import json
from datetime import datetime

class VestAPITester:
    def __init__(self, base_url="https://clientdealcard.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_contacts = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if method == 'GET' and 'education' in endpoint:
                        print(f"   📚 Education topics count: {len(response_data)}")
                    elif method == 'POST' and 'contacts' in endpoint:
                        print(f"   👤 Contact created: {response_data.get('name')} (Status: {response_data.get('status')})")
                        self.created_contacts.append(response_data.get('id'))
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_education_endpoints(self):
        """Test education-related endpoints"""
        print("\n📚 TESTING EDUCATION ENDPOINTS")
        
        # Test GET /api/education
        success, topics = self.run_test("Get All Education Topics", "GET", "education", 200)
        if not success:
            return False
            
        # Verify we have 8 topics
        if len(topics) != 8:
            print(f"❌ Expected 8 education topics, got {len(topics)}")
            return False
        
        # Verify topic structure
        required_fields = ['id', 'title', 'subtitle', 'content', 'order', 'icon']
        for i, topic in enumerate(topics):
            for field in required_fields:
                if field not in topic:
                    print(f"❌ Topic {i+1} missing required field: {field}")
                    return False
        
        print("✅ All 8 education topics have correct structure")
        
        # Test GET /api/education/{topic_id}
        first_topic_id = topics[0]['id']
        success, topic = self.run_test(f"Get Specific Topic ({first_topic_id})", "GET", f"education/{first_topic_id}", 200)
        if not success:
            return False
            
        # Test invalid topic ID
        success, _ = self.run_test("Get Invalid Topic", "GET", "education/invalid-id", 404)
        return success

    def test_contact_creation(self):
        """Test contact creation with different entry paths"""
        print("\n👤 TESTING CONTACT CREATION")
        
        # Test Start My Search contact creation
        search_contact = {
            "name": f"Test Search User {datetime.now().strftime('%H%M%S')}",
            "phone": "555-0101",
            "email": f"search.test.{datetime.now().strftime('%H%M%S')}@example.com",
            "entry_path": "start-my-search"
        }
        
        success, contact_data = self.run_test("Create Start My Search Contact", "POST", "contacts", 200, search_contact)
        if not success:
            return False
            
        # Verify status is SEARCHING
        if contact_data.get('status') != 'SEARCHING':
            print(f"❌ Expected status SEARCHING, got {contact_data.get('status')}")
            return False
            
        search_contact_id = contact_data.get('id')
        
        # Test Ready for Numbers contact creation
        ready_contact = {
            "name": f"Test Ready User {datetime.now().strftime('%H%M%S')}",
            "phone": "555-0102", 
            "email": f"ready.test.{datetime.now().strftime('%H%M%S')}@example.com",
            "entry_path": "ready-for-numbers"
        }
        
        success, contact_data = self.run_test("Create Ready for Numbers Contact", "POST", "contacts", 200, ready_contact)
        if not success:
            return False
            
        # Verify status is READY
        if contact_data.get('status') != 'READY':
            print(f"❌ Expected status READY, got {contact_data.get('status')}")
            return False
            
        ready_contact_id = contact_data.get('id')
        
        # Test duplicate email handling (should update existing contact)
        duplicate_contact = {
            "name": search_contact['name'],
            "phone": search_contact['phone'],
            "email": search_contact['email'],
            "entry_path": "ready-for-numbers"  # Advancing from SEARCHING to READY
        }
        
        success, updated_contact = self.run_test("Update Existing Contact (Forward Progression)", "POST", "contacts", 200, duplicate_contact)
        if not success:
            return False
            
        # Verify status advanced to READY
        if updated_contact.get('status') != 'READY':
            print(f"❌ Expected status to advance to READY, got {updated_contact.get('status')}")
            return False
            
        print("✅ Forward progression working correctly")
        
        return True

    def test_contact_retrieval(self):
        """Test contact retrieval"""
        print("\n🔍 TESTING CONTACT RETRIEVAL")
        
        if not self.created_contacts:
            print("❌ No contacts created to test retrieval")
            return False
            
        contact_id = self.created_contacts[0]
        success, contact = self.run_test(f"Get Contact {contact_id}", "GET", f"contacts/{contact_id}", 200)
        if not success:
            return False
            
        # Test invalid contact ID
        success, _ = self.run_test("Get Invalid Contact", "GET", "contacts/invalid-id", 404)
        return success

    def test_contact_status_advancement(self):
        """Test contact status advancement"""
        print("\n⬆️ TESTING STATUS ADVANCEMENT")
        
        if not self.created_contacts:
            print("❌ No contacts created to test advancement")
            return False
            
        contact_id = self.created_contacts[0]
        success, result = self.run_test(f"Advance Contact Status", "POST", f"contacts/{contact_id}/advance", 200)
        if not success:
            return False
            
        print(f"✅ Status advancement result: {result}")
        return True

    def test_contact_updates(self):
        """Test contact updates via PATCH"""
        print("\n✏️ TESTING CONTACT UPDATES")
        
        if not self.created_contacts:
            print("❌ No contacts created to test updates")
            return False
            
        contact_id = self.created_contacts[0]
        
        # Test status update
        update_data = {"status": "READY"}
        success, updated_contact = self.run_test(f"Update Contact Status", "PATCH", f"contacts/{contact_id}", 200, update_data)
        if not success:
            return False
            
        # Test pause functionality
        pause_data = {"pause_type": "LIGHT_TOUCH"}
        success, paused_contact = self.run_test(f"Pause Contact", "PATCH", f"contacts/{contact_id}", 200, pause_data)
        return success

    def test_activity_logs(self):
        """Test activity log retrieval"""
        print("\n📋 TESTING ACTIVITY LOGS")
        
        if not self.created_contacts:
            print("❌ No contacts created to test activity logs")
            return False
            
        contact_id = self.created_contacts[0]
        success, activities = self.run_test(f"Get Contact Activity", "GET", f"contacts/{contact_id}/activity", 200)
        if not success:
            return False
            
        print(f"✅ Activity log entries: {len(activities)}")
        return True

    def test_a2_checklist_creation(self):
        """Test A2 Checklist creation and broker task generation"""
        print("\n📋 TESTING A2 CHECKLIST CREATION")
        
        if not self.created_contacts:
            print("❌ No contacts created to test A2 checklist")
            return False
            
        contact_id = self.created_contacts[0]
        
        # Create comprehensive A2 checklist data
        checklist_data = {
            "contact_id": contact_id,
            "street_address": "123 Test Street",
            "city": "Denver",
            "state": "CO",
            "zip_code": "80301",
            "vehicle_condition": "EITHER",
            "vehicle_types": ["car", "suv", "truck"],
            "budget_range": "35k-50k",
            "payment_expectation": "450",
            "money_down": "5000",
            "timeline": "WITHIN_30_DAYS",
            "has_trade_in": True,
            "specific_vehicle": "2024 Toyota Tacoma TRD Pro",
            "special_requests": "Prefer red or black color"
        }
        
        success, checklist = self.run_test("Create A2 Checklist", "POST", "checklist", 200, checklist_data)
        if not success:
            return False
            
        # Verify checklist structure
        required_fields = ['id', 'contact_id', 'street_address', 'city', 'state', 'zip_code', 
                          'vehicle_condition', 'vehicle_types', 'budget_range', 'payment_expectation',
                          'money_down', 'timeline', 'has_trade_in', 'is_complete']
        
        for field in required_fields:
            if field not in checklist:
                print(f"❌ Checklist missing required field: {field}")
                return False
                
        print("✅ A2 Checklist created with all required fields")
        
        # Verify contact status was updated to READY
        success, updated_contact = self.run_test(f"Verify Contact Status Updated", "GET", f"contacts/{contact_id}", 200)
        if not success:
            return False
            
        if updated_contact.get('status') != 'READY':
            print(f"❌ Expected contact status READY after checklist, got {updated_contact.get('status')}")
            return False
            
        print("✅ Contact status correctly updated to READY")
        
        return True

    def test_a2_checklist_retrieval(self):
        """Test A2 Checklist retrieval"""
        print("\n🔍 TESTING A2 CHECKLIST RETRIEVAL")
        
        if not self.created_contacts:
            print("❌ No contacts created to test checklist retrieval")
            return False
            
        contact_id = self.created_contacts[0]
        success, checklist = self.run_test(f"Get A2 Checklist", "GET", f"checklist/{contact_id}", 200)
        if not success:
            return False
            
        print(f"✅ Retrieved checklist for contact {contact_id}")
        
        # Test invalid contact ID
        success, _ = self.run_test("Get Invalid Checklist", "GET", "checklist/invalid-id", 404)
        return success

    def test_broker_tasks(self):
        """Test broker task creation and retrieval"""
        print("\n📋 TESTING BROKER TASKS")
        
        # Get all broker tasks
        success, tasks = self.run_test("Get All Broker Tasks", "GET", "tasks", 200)
        if not success:
            return False
            
        print(f"✅ Retrieved {len(tasks)} broker tasks")
        
        # Check if we have any A2_REVIEW tasks (should be created after checklist submission)
        a2_review_tasks = [task for task in tasks if task.get('task_type') == 'A2_REVIEW']
        if a2_review_tasks:
            print(f"✅ Found {len(a2_review_tasks)} A2_REVIEW tasks")
            
            # Test updating task status
            task_id = a2_review_tasks[0]['id']
            success, result = self.run_test("Update Task Status", "PATCH", f"tasks/{task_id}?status=completed", 200)
            if not success:
                return False
                
            print("✅ Task status updated successfully")
        
        return True

    def test_a2_checklist_validation(self):
        """Test A2 Checklist validation with missing fields"""
        print("\n❌ TESTING A2 CHECKLIST VALIDATION")
        
        if not self.created_contacts:
            print("❌ No contacts created to test validation")
            return False
            
        contact_id = self.created_contacts[0]
        
        # Test with missing required fields
        incomplete_data = {
            "contact_id": contact_id,
            "street_address": "123 Test Street",
            # Missing other required fields
        }
        
        success, _ = self.run_test("Create Incomplete Checklist", "POST", "checklist", 422, incomplete_data)
        if not success:
            print("❌ Expected validation error for incomplete checklist")
            return False
            
        print("✅ Validation correctly rejected incomplete checklist")
        
        # Test with invalid contact ID
        invalid_data = {
            "contact_id": "invalid-contact-id",
            "street_address": "123 Test Street",
            "city": "Denver",
            "state": "CO",
            "zip_code": "80301",
            "vehicle_condition": "NEW",
            "vehicle_types": ["car"],
            "budget_range": "20k-35k",
            "payment_expectation": "300",
            "money_down": "0",
            "timeline": "ASAP",
            "has_trade_in": False
        }
        
        success, _ = self.run_test("Create Checklist Invalid Contact", "POST", "checklist", 404, invalid_data)
        return success

def main():
    print("🚗 The VEST API Testing Suite")
    print("=" * 50)
    
    tester = VestAPITester()
    
    # Test sequence
    tests = [
        ("API Root", tester.test_root_endpoint),
        ("Education Endpoints", tester.test_education_endpoints),
        ("Contact Creation", tester.test_contact_creation),
        ("Contact Retrieval", tester.test_contact_retrieval),
        ("Status Advancement", tester.test_contact_status_advancement),
        ("Contact Updates", tester.test_contact_updates),
        ("Activity Logs", tester.test_activity_logs),
        ("A2 Checklist Creation", tester.test_a2_checklist_creation),
        ("A2 Checklist Retrieval", tester.test_a2_checklist_retrieval),
        ("Broker Tasks", tester.test_broker_tasks),
        ("A2 Checklist Validation", tester.test_a2_checklist_validation),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        print(f"\n{'='*20} {test_name} {'='*20}")
        try:
            if not test_func():
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Print final results
    print(f"\n{'='*50}")
    print(f"📊 FINAL RESULTS")
    print(f"{'='*50}")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if failed_tests:
        print(f"\n❌ Failed test categories: {', '.join(failed_tests)}")
        return 1
    else:
        print(f"\n✅ All test categories passed!")
        return 0

if __name__ == "__main__":
    sys.exit(main())