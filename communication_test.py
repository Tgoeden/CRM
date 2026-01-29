import requests
import sys
import json
from datetime import datetime

class CommunicationAPITester:
    def __init__(self, base_url="http://localhost:8001"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_contact_id = None
        self.broker_token = None
        self.test_message_id = None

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

    def setup_test_contact(self):
        """Create a test contact for communication testing"""
        print("\n👤 SETTING UP TEST CONTACT")
        
        contact_data = {
            "name": f"Test Communication User {datetime.now().strftime('%H%M%S')}",
            "phone": "555-0199",
            "email": f"comm.test.{datetime.now().strftime('%H%M%S')}@example.com",
            "entry_path": "start-my-search"
        }
        
        success, contact = self.run_test("Create Test Contact", "POST", "contacts", 200, contact_data)
        if success:
            self.test_contact_id = contact.get('id')
            print(f"✅ Test contact created: {self.test_contact_id}")
            return True
        return False

    def setup_broker_auth(self):
        """Setup broker authentication"""
        print("\n🔐 SETTING UP BROKER AUTHENTICATION")
        
        # Test broker login with provided credentials
        login_data = {
            "email": "tim@thevest.com",
            "password": "testpass123"
        }
        
        success, login_response = self.run_test("Broker Login", "POST", "auth/login", 200, login_data)
        if success:
            self.broker_token = login_response.get('access_token')
            if self.broker_token:
                print("✅ Broker authentication successful")
                return True
            else:
                print("❌ No access token received")
                return False
        else:
            print("❌ Broker login failed - checking if master account exists")
            
            # Check if master owner exists
            success, master_check = self.run_test("Check Master Owner", "GET", "auth/check-master", 200)
            if success and not master_check.get('master_exists', False):
                print("❌ Master owner doesn't exist - need to create one first")
                
                # Try to create master owner
                master_data = {
                    "name": "Tim",
                    "email": "tim@thevest.com",
                    "password": "testpass123",
                    "phone": "555-0100"
                }
                
                success, master_response = self.run_test("Setup Master Owner", "POST", "auth/setup-master", 200, master_data)
                if success:
                    self.broker_token = master_response.get('access_token')
                    print("✅ Master owner created and authenticated")
                    return True
                    
            return False

    def test_client_message_sending(self):
        """Test POST /api/messages - Client sends message"""
        print("\n💬 TESTING CLIENT MESSAGE SENDING")
        
        if not self.test_contact_id:
            print("❌ No test contact available")
            return False
        
        # Test regular message
        message_data = {
            "contact_id": self.test_contact_id,
            "content": "Hi Tim, I'm interested in finding a reliable SUV for my family. Can you help me understand the process?"
        }
        
        success, message_response = self.run_test("Send Client Message", "POST", "messages", 200, message_data)
        if not success:
            return False
            
        # Verify message structure
        required_fields = ['id', 'contact_id', 'content', 'message_type', 'deal_stage', 'is_read', 'requires_response', 'created_at']
        for field in required_fields:
            if field not in message_response:
                print(f"❌ Message response missing field: {field}")
                return False
                
        if message_response.get('message_type') != 'CLIENT_MESSAGE':
            print(f"❌ Expected message_type CLIENT_MESSAGE, got {message_response.get('message_type')}")
            return False
            
        self.test_message_id = message_response.get('id')
        print("✅ Client message sent successfully")
        
        # Test pricing-related message (should trigger checklist redirect)
        pricing_message = {
            "contact_id": self.test_contact_id,
            "content": "What would be the monthly payment for a $30,000 SUV? I want to know the pricing details and rates."
        }
        
        success, pricing_response = self.run_test("Send Pricing Message", "POST", "messages", 200, pricing_message)
        if not success:
            return False
            
        # Check if requires_response is False (indicating redirect)
        if pricing_response.get('requires_response') != False:
            print("⚠️ Pricing message should trigger checklist redirect (requires_response=False)")
        else:
            print("✅ Pricing message correctly triggers checklist redirect")
            
        return True

    def test_broker_response(self):
        """Test POST /api/messages/broker - Broker response (auth required)"""
        print("\n📨 TESTING BROKER RESPONSE")
        
        if not self.broker_token:
            print("❌ No broker token available")
            return False
            
        if not self.test_contact_id:
            print("❌ No test contact available")
            return False
        
        # Test broker response
        response_data = {
            "contact_id": self.test_contact_id,
            "content": "Hi! I'd be happy to help you find the perfect SUV for your family. Let me know your specific needs and budget, and I'll get started on finding options for you."
        }
        
        auth_headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.broker_token}'
        }
        
        success, broker_response = self.run_test("Send Broker Response", "POST", "messages/broker", 200, response_data, auth_headers)
        if not success:
            return False
            
        # Verify broker response structure
        if broker_response.get('message_type') != 'BROKER_RESPONSE':
            print(f"❌ Expected message_type BROKER_RESPONSE, got {broker_response.get('message_type')}")
            return False
            
        if broker_response.get('requires_response') != False:
            print(f"❌ Broker responses should not require response, got {broker_response.get('requires_response')}")
            return False
            
        print("✅ Broker response sent successfully")
        return True

    def test_message_thread_retrieval(self):
        """Test GET /api/messages/{contact_id} - Message thread"""
        print("\n🧵 TESTING MESSAGE THREAD RETRIEVAL")
        
        if not self.test_contact_id:
            print("❌ No test contact available")
            return False
        
        # Get message thread
        success, messages = self.run_test("Get Message Thread", "GET", f"messages/{self.test_contact_id}", 200)
        if not success:
            return False
            
        if not isinstance(messages, list):
            print(f"❌ Expected list of messages, got {type(messages)}")
            return False
            
        print(f"✅ Retrieved {len(messages)} messages in thread")
        
        # Verify messages are properly structured
        for i, msg in enumerate(messages):
            required_fields = ['id', 'contact_id', 'content', 'message_type', 'created_at']
            for field in required_fields:
                if field not in msg:
                    print(f"❌ Message {i+1} missing field: {field}")
                    return False
                    
        print("✅ Message thread structure correct")
        
        # Test unread count
        success, unread_data = self.run_test("Get Unread Count", "GET", f"messages/{self.test_contact_id}/unread-count", 200)
        if not success:
            return False
            
        if 'unread_count' not in unread_data:
            print("❌ Unread count response missing unread_count field")
            return False
            
        print(f"✅ Unread count: {unread_data['unread_count']}")
        return True

    def test_call_logging(self):
        """Test POST /api/calls - Log call attempt"""
        print("\n📞 TESTING CALL LOGGING")
        
        if not self.test_contact_id:
            print("❌ No test contact available")
            return False
        
        # Log call attempt
        call_data = {
            "contact_id": self.test_contact_id
        }
        
        success, call_response = self.run_test("Log Call Attempt", "POST", "calls", 200, call_data)
        if not success:
            return False
            
        # Verify call log structure
        required_fields = ['id', 'contact_id', 'deal_stage', 'direction', 'call_completed', 'created_at']
        for field in required_fields:
            if field not in call_response:
                print(f"❌ Call log missing field: {field}")
                return False
                
        if call_response.get('call_completed') != False:
            print(f"❌ Call should not assume completion, got call_completed={call_response.get('call_completed')}")
            return False
            
        if call_response.get('direction') != 'client_to_broker':
            print(f"❌ Expected direction client_to_broker, got {call_response.get('direction')}")
            return False
            
        print("✅ Call attempt logged successfully")
        
        # Get call logs for contact
        success, call_logs = self.run_test("Get Call Logs", "GET", f"calls/{self.test_contact_id}", 200)
        if not success:
            return False
            
        if not isinstance(call_logs, list):
            print(f"❌ Expected list of call logs, got {type(call_logs)}")
            return False
            
        print(f"✅ Retrieved {len(call_logs)} call logs")
        return True

    def test_communication_summary(self):
        """Test GET /api/contacts/{id}/communication-summary - Stats"""
        print("\n📊 TESTING COMMUNICATION SUMMARY")
        
        if not self.test_contact_id:
            print("❌ No test contact available")
            return False
        
        # Get communication summary
        success, summary = self.run_test("Get Communication Summary", "GET", f"contacts/{self.test_contact_id}/communication-summary", 200)
        if not success:
            return False
            
        # Verify summary structure
        required_fields = ['total_messages', 'client_messages', 'broker_responses', 'unread_client_messages', 'total_calls', 'has_pending_response']
        for field in required_fields:
            if field not in summary:
                print(f"❌ Communication summary missing field: {field}")
                return False
                
        print(f"✅ Communication summary: {summary['total_messages']} messages, {summary['total_calls']} calls")
        print(f"   Client messages: {summary['client_messages']}, Broker responses: {summary['broker_responses']}")
        print(f"   Unread: {summary['unread_client_messages']}, Pending response: {summary['has_pending_response']}")
        
        return True

    def test_broker_notifications(self):
        """Test broker notification system"""
        print("\n🔔 TESTING BROKER NOTIFICATIONS")
        
        if not self.broker_token:
            print("❌ No broker token available")
            return False
            
        auth_headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.broker_token}'
        }
        
        # Get notification count
        success, count_data = self.run_test("Get Notification Count", "GET", "notifications/count", 200, headers=auth_headers)
        if not success:
            return False
            
        if 'unread_count' not in count_data:
            print("❌ Notification count missing unread_count field")
            return False
            
        print(f"✅ Unread notifications: {count_data['unread_count']}")
        
        # Get all notifications
        success, notifications = self.run_test("Get All Notifications", "GET", "notifications", 200, headers=auth_headers)
        if not success:
            return False
            
        if not isinstance(notifications, list):
            print(f"❌ Expected list of notifications, got {type(notifications)}")
            return False
            
        print(f"✅ Retrieved {len(notifications)} notifications")
        return True

    def test_message_read_status(self):
        """Test message read status functionality"""
        print("\n👁️ TESTING MESSAGE READ STATUS")
        
        if not self.test_message_id:
            print("❌ No test message ID available")
            return False
            
        # Mark message as read
        success, read_response = self.run_test("Mark Message Read", "PATCH", f"messages/{self.test_message_id}/read", 200)
        if not success:
            return False
            
        if not read_response.get('success'):
            print("❌ Mark message read did not return success=true")
            return False
            
        print("✅ Message marked as read successfully")
        return True

def main():
    print("🚗 The VEST Communication API Testing Suite")
    print("=" * 60)
    
    tester = CommunicationAPITester()
    
    # Setup phase
    print("\n🔧 SETUP PHASE")
    if not tester.setup_test_contact():
        print("❌ Failed to setup test contact - aborting tests")
        return 1
        
    if not tester.setup_broker_auth():
        print("❌ Failed to setup broker authentication - aborting tests")
        return 1
    
    # Communication tests
    tests = [
        ("Client Message Sending", tester.test_client_message_sending),
        ("Broker Response", tester.test_broker_response),
        ("Message Thread Retrieval", tester.test_message_thread_retrieval),
        ("Call Logging", tester.test_call_logging),
        ("Communication Summary", tester.test_communication_summary),
        ("Broker Notifications", tester.test_broker_notifications),
        ("Message Read Status", tester.test_message_read_status),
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
    print(f"\n{'='*60}")
    print(f"📊 FINAL RESULTS")
    print(f"{'='*60}")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if failed_tests:
        print(f"\n❌ Failed test categories: {', '.join(failed_tests)}")
        return 1
    else:
        print(f"\n✅ All communication tests passed!")
        return 0

if __name__ == "__main__":
    sys.exit(main())