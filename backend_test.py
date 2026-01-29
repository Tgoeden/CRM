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
        
        success, updated_contact = self.run_test("Update Existing Contact (Forward Progression)", "POST", "contacts", 201, duplicate_contact)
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