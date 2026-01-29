import requests
import sys
from datetime import datetime

class VestAPITester:
    def __init__(self, base_url="https://clientdealcard.preview.emergentagent.com"):
        # Normalize base_url (no trailing slash)
        self.base_url = base_url.rstrip("/")
        self.api_url = f"{self.base_url}/api"

        self.tests_run = 0
        self.tests_passed = 0

        self.created_contacts = []
        self.broker_token = None
        self.test_message_id = None

    def _safe_json(self, response):
        """Try to parse JSON; fallback to text."""
        try:
            return response.json()
        except Exception:
            return {"_raw": response.text}

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, timeout=20):
        """
        Run a single API test.
        - endpoint: can be "" or "education" or "tasks/123?status=completed"
        - data: dict for POST/PATCH JSON body
        - headers: dict; if None, defaults to JSON content-type
        """
        endpoint = endpoint.lstrip("/")  # avoid // in URL
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url

        if headers is None:
            headers = {"Content-Type": "application/json"}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   {method} {url}")

        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, headers=headers, timeout=timeout)
            elif method.upper() == "PATCH":
                # PATCH can include json data OR no body (querystring update)
                response = requests.patch(url, json=data, headers=headers, timeout=timeout)
            else:
                print(f"❌ Unsupported method: {method}")
                return False, {}

            success = response.status_code == expected_status

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")

                response_data = self._safe_json(response)

                # Helpful prints
                if method.upper() == "GET" and "education" in endpoint:
                    if isinstance(response_data, list):
                        print(f"   📚 Education topics count: {len(response_data)}")
                elif method.upper() == "POST" and "contacts" in endpoint:
                    if isinstance(response_data, dict):
                        print(f"   👤 Contact: {response_data.get('name')} (Status: {response_data.get('status')})")
                        if response_data.get("id"):
                            self.created_contacts.append(response_data.get("id"))

                return True, response_data

            # failure
            print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
            error_data = self._safe_json(response)
            print(f"   Error: {error_data}")
            return False, error_data

        except Exception as e:
            print(f"❌ Failed - Exception: {str(e)}")
            return False, {"exception": str(e)}

    # -----------------------------
    # BASIC
    # -----------------------------
    def test_root_endpoint(self):
        return self.run_test("API Root", "GET", "", 200)[0]

    # -----------------------------
    # EDUCATION
    # -----------------------------
    def test_education_endpoints(self):
        print("\n📚 TESTING EDUCATION ENDPOINTS")

        success, topics = self.run_test("Get All Education Topics", "GET", "education", 200)
        if not success:
            return False

        if not isinstance(topics, list):
            print("❌ Expected list of topics")
            return False

        if len(topics) != 8:
            print(f"❌ Expected 8 education topics, got {len(topics)}")
            return False

        required_fields = ["id", "title", "subtitle", "content", "order", "icon"]
        for i, topic in enumerate(topics):
            for field in required_fields:
                if field not in topic:
                    print(f"❌ Topic {i+1} missing required field: {field}")
                    return False

        print("✅ All 8 education topics have correct structure")

        first_topic_id = topics[0]["id"]
        success, _ = self.run_test(f"Get Specific Topic ({first_topic_id})", "GET", f"education/{first_topic_id}", 200)
        if not success:
            return False

        success, _ = self.run_test("Get Invalid Topic", "GET", "education/invalid-id", 404)
        return success

    # -----------------------------
    # CONTACTS
    # -----------------------------
    def test_contact_creation(self):
        print("\n👤 TESTING CONTACT CREATION")

        stamp = datetime.now().strftime("%H%M%S")

        search_contact = {
            "name": f"Test Search User {stamp}",
            "phone": "555-0101",
            "email": f"search.test.{stamp}@example.com",
            "entry_path": "start-my-search"
        }

        success, contact_data = self.run_test("Create Start My Search Contact", "POST", "contacts", 200, search_contact)
        if not success:
            return False

        if contact_data.get("status") != "SEARCHING":
            print(f"❌ Expected status SEARCHING, got {contact_data.get('status')}")
            return False

        ready_contact = {
            "name": f"Test Ready User {stamp}",
            "phone": "555-0102",
            "email": f"ready.test.{stamp}@example.com",
            "entry_path": "ready-for-numbers"
        }

        success, contact_data2 = self.run_test("Create Ready for Numbers Contact", "POST", "contacts", 200, ready_contact)
        if not success:
            return False

        if contact_data2.get("status") != "READY":
            print(f"❌ Expected status READY, got {contact_data2.get('status')}")
            return False

        # Duplicate email handling should allow forward progression
        duplicate_contact = {
            "name": search_contact["name"],
            "phone": search_contact["phone"],
            "email": search_contact["email"],
            "entry_path": "ready-for-numbers"
        }

        success, updated_contact = self.run_test("Update Existing Contact (Forward Progression)", "POST", "contacts", 200, duplicate_contact)
        if not success:
            return False

        if updated_contact.get("status") != "READY":
            print(f"❌ Expected status to advance to READY, got {updated_contact.get('status')}")
            return False

        print("✅ Forward progression working correctly")
        return True

    def test_contact_retrieval(self):
        print("\n🔍 TESTING CONTACT RETRIEVAL")

        if not self.created_contacts:
            print("❌ No contacts created to test retrieval")
            return False

        contact_id = self.created_contacts[0]
        success, _ = self.run_test(f"Get Contact {contact_id}", "GET", f"contacts/{contact_id}", 200)
        if not success:
            return False

        success, _ = self.run_test("Get Invalid Contact", "GET", "contacts/invalid-id", 404)
        return success

    def test_contact_status_advancement(self):
        print("\n⬆️ TESTING STATUS ADVANCEMENT")

        if not self.created_contacts:
            print("❌ No contacts created to test advancement")
            return False

        contact_id = self.created_contacts[0]
        success, result = self.run_test("Advance Contact Status", "POST", f"contacts/{contact_id}/advance", 200)
        if not success:
            return False

        print(f"✅ Status advancement result: {result}")
        return True

    def test_contact_updates(self):
        print("\n✏️ TESTING CONTACT UPDATES")

        if not self.created_contacts:
            print("❌ No contacts created to test updates")
            return False

        contact_id = self.created_contacts[0]

        success, _ = self.run_test("Update Contact Status", "PATCH", f"contacts/{contact_id}", 200, {"status": "READY"})
        if not success:
            return False

        success, _ = self.run_test("Pause Contact", "PATCH", f"contacts/{contact_id}", 200, {"pause_type": "LIGHT_TOUCH"})
        return success

    def test_activity_logs(self):
        print("\n📋 TESTING ACTIVITY LOGS")

        if not self.created_contacts:
            print("❌ No contacts created to test activity logs")
            return False

        contact_id = self.created_contacts[0]
        success, activities = self.run_test("Get Contact Activity", "GET", f"contacts/{contact_id}/activity", 200)
        if not success:
            return False

        if not isinstance(activities, list):
            print("❌ Expected list of activities")
            return False

        print(f"✅ Activity log entries: {len(activities)}")
        return True

    # -----------------------------
    # A2 CHECKLIST + TASKS
    # -----------------------------
    def test_a2_checklist_creation(self):
        print("\n📋 TESTING A2 CHECKLIST CREATION")

        if not self.created_contacts:
            print("❌ No contacts created to test A2 checklist")
            return False

        contact_id = self.created_contacts[0]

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
            "trade_in_year": "2018",
            "trade_in_make": "Toyota",
            "trade_in_model": "4Runner",
            "trade_in_trim": "SR5",
            "trade_in_condition": "Good",
            "trade_in_needs": "None",
            "trade_in_payoff": "0",
            "trade_in_lender": "",
            "specific_vehicle": "2024 Toyota Tacoma TRD Pro",
            "special_requests": "Prefer red or black color",
            "comments": "Test checklist submission"
        }

        success, checklist = self.run_test("Create A2 Checklist", "POST", "checklist", 200, checklist_data)
        if not success:
            return False

        required_fields = [
            "id", "contact_id", "street_address", "city", "state", "zip_code",
            "vehicle_condition", "vehicle_types", "budget_range", "payment_expectation",
            "money_down", "timeline", "has_trade_in", "is_complete"
        ]

        for field in required_fields:
            if field not in checklist:
                print(f"❌ Checklist missing required field: {field}")
                return False

        print("✅ A2 Checklist created with all required fields")

        success, updated_contact = self.run_test("Verify Contact Status Updated", "GET", f"contacts/{contact_id}", 200)
        if not success:
            return False

        if updated_contact.get("status") != "READY":
            print(f"❌ Expected contact status READY after checklist, got {updated_contact.get('status')}")
            return False

        print("✅ Contact status correctly updated to READY")
        return True

    def test_a2_checklist_retrieval(self):
        print("\n🔍 TESTING A2 CHECKLIST RETRIEVAL")

        if not self.created_contacts:
            print("❌ No contacts created to test checklist retrieval")
            return False

        contact_id = self.created_contacts[0]
        success, _ = self.run_test("Get A2 Checklist", "GET", f"checklist/{contact_id}", 200)
        if not success:
            return False

        success, _ = self.run_test("Get Invalid Checklist", "GET", "checklist/invalid-id", 404)
        return success

    def test_broker_tasks(self):
        print("\n📋 TESTING BROKER TASKS")

        success, tasks = self.run_test("Get All Broker Tasks", "GET", "tasks", 200)
        if not success:
            return False

        if not isinstance(tasks, list):
            print("❌ Expected list of tasks")
            return False

        print(f"✅ Retrieved {len(tasks)} broker tasks")

        a2_review_tasks = [task for task in tasks if task.get("task_type") == "A2_REVIEW"]
        if a2_review_tasks:
            task_id = a2_review_tasks[0]["id"]
            # tasks update expects query param status in your API implementation
            success, _ = self.run_test("Update Task Status", "PATCH", f"tasks/{task_id}?status=completed", 200)
            if not success:
                return False
            print("✅ Task status updated successfully")

        return True

    def test_a2_checklist_validation(self):
        print("\n❌ TESTING A2 CHECKLIST VALIDATION")

        if not self.created_contacts:
            print("❌ No contacts created to test validation")
            return False

        contact_id = self.created_contacts[0]

        incomplete_data = {
            "contact_id": contact_id,
            "street_address": "123 Test Street"
        }

        success, _ = self.run_test("Create Incomplete Checklist", "POST", "checklist", 422, incomplete_data)
        if not success:
            print("❌ Expected validation error for incomplete checklist")
            return False

        print("✅ Validation correctly rejected incomplete checklist")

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

    # -----------------------------
    # BROKER AUTH + COMMUNICATION (STEP 5)
    # -----------------------------
    def test_broker_authentication(self):
        print("\n🔐 TESTING BROKER AUTHENTICATION")

        success, master_check = self.run_test("Check Master Owner Exists", "GET", "auth/check-master", 200)
        if not success:
            return False

        print(f"✅ Master owner exists: {master_check.get('master_exists', False)}")

        login_data = {
            "email": "tim@thevest.com",
            "password": "testpass123"
        }

        success, login_response = self.run_test("Broker Login", "POST", "auth/login", 200, login_data)
        if not success:
            print("❌ Broker login failed - master account may not exist")
            return False

        self.broker_token = login_response.get("access_token")
        if not self.broker_token:
            print("❌ No access token received from login")
            return False

        print("✅ Broker login successful, token received")

        auth_headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.broker_token}"
        }

        success, broker_info = self.run_test("Verify Token", "GET", "auth/verify", 200, headers=auth_headers)
        if not success:
            return False

        print(f"✅ Token verified for broker: {broker_info.get('name')}")
        return True

    def test_client_messages(self):
        print("\n💬 TESTING CLIENT MESSAGES")

        if not self.created_contacts:
            print("❌ No contacts created to test messaging")
            return False

        contact_id = self.created_contacts[0]

        message_data = {
            "contact_id": contact_id,
            "content": "Hi Tim, I'm interested in finding a reliable SUV for my family. Can you help me understand the process?"
        }

        success, message_response = self.run_test("Send Client Message", "POST", "messages", 200, message_data)
        if not success:
            return False

        required_fields = ["id", "contact_id", "content", "message_type", "deal_stage", "is_read", "requires_response", "created_at"]
        for field in required_fields:
            if field not in message_response:
                print(f"❌ Message response missing field: {field}")
                return False

        if message_response.get("message_type") != "CLIENT_MESSAGE":
            print(f"❌ Expected message_type CLIENT_MESSAGE, got {message_response.get('message_type')}")
            return False

        self.test_message_id = message_response.get("id")
        print("✅ Client message sent successfully")

        pricing_message = {
            "contact_id": contact_id,
            "content": "What would be the monthly payment for a $30,000 SUV? I want to know the pricing details."
        }

        success, pricing_response = self.run_test("Send Pricing Message", "POST", "messages", 200, pricing_message)
        if not success:
            return False

        # In your Step5 logic, pricing question may flip requires_response False if checklist missing.
        if pricing_response.get("requires_response") is not False:
            print("⚠️ Pricing message did not set requires_response=False (might be OK depending on stage/checklist)")

        print("✅ Pricing message handling ran")
        return True

    def test_broker_responses(self):
        print("\n📨 TESTING BROKER RESPONSES")

        if not self.broker_token:
            print("❌ No broker token available for authenticated requests")
            return False

        if not self.created_contacts:
            print("❌ No contacts created to test broker responses")
            return False

        contact_id = self.created_contacts[0]

        response_data = {
            "contact_id": contact_id,
            "content": "Hi! I’d be happy to help. Tell me what you need (size, budget, timeline), and I’ll start pulling options."
        }

        auth_headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.broker_token}"
        }

        # IMPORTANT: headers must be passed as headers=auth_headers
        success, broker_response = self.run_test("Send Broker Response", "POST", "messages/broker", 200, data=response_data, headers=auth_headers)
        if not success:
            return False

        if broker_response.get("message_type") != "BROKER_RESPONSE":
            print(f"❌ Expected message_type BROKER_RESPONSE, got {broker_response.get('message_type')}")
            return False

        if broker_response.get("requires_response") is not False:
            print(f"❌ Broker responses should not require response, got {broker_response.get('requires_response')}")
            return False

        print("✅ Broker response sent successfully")
        return True

    def test_message_threads(self):
        print("\n🧵 TESTING MESSAGE THREADS")

        if not self.created_contacts:
            print("❌ No contacts created to test message threads")
            return False

        contact_id = self.created_contacts[0]

        success, messages = self.run_test("Get Message Thread", "GET", f"messages/{contact_id}", 200)
        if not success:
            return False

        if not isinstance(messages, list):
            print(f"❌ Expected list of messages, got {type(messages)}")
            return False

        print(f"✅ Retrieved {len(messages)} messages in thread")

        success, unread_data = self.run_test("Get Unread Count", "GET", f"messages/{contact_id}/unread-count", 200)
        if not success:
            return False

        if "unread_count" not in unread_data:
            print("❌ Unread count response missing unread_count field")
            return False

        print(f"✅ Unread count: {unread_data['unread_count']}")
        return True

    def test_call_logging(self):
        print("\n📞 TESTING CALL LOGGING")

        if not self.created_contacts:
            print("❌ No contacts created to test call logging")
            return False

        contact_id = self.created_contacts[0]

        success, call_response = self.run_test("Log Call Attempt", "POST", "calls", 200, {"contact_id": contact_id})
        if not success:
            return False

        required_fields = ["id", "contact_id", "deal_stage", "direction", "call_completed", "created_at"]
        for field in required_fields:
            if field not in call_response:
                print(f"❌ Call log missing field: {field}")
                return False

        if call_response.get("call_completed") is not False:
            print(f"❌ Call should not assume completion, got call_completed={call_response.get('call_completed')}")
            return False

        print("✅ Call attempt logged successfully")

        success, call_logs = self.run_test("Get Call Logs", "GET", f"calls/{contact_id}", 200)
        if not success:
            return False

        if not isinstance(call_logs, list):
            print(f"❌ Expected list of call logs, got {type(call_logs)}")
            return False

        print(f"✅ Retrieved {len(call_logs)} call logs")
        return True

    def test_communication_summary(self):
        print("\n📊 TESTING COMMUNICATION SUMMARY")

        if not self.created_contacts:
            print("❌ No contacts created to test communication summary")
            return False

        contact_id = self.created_contacts[0]

        success, summary = self.run_test("Get Communication Summary", "GET", f"contacts/{contact_id}/communication-summary", 200)
        if not success:
            return False

        required_fields = ["total_messages", "client_messages", "broker_responses", "unread_client_messages", "total_calls", "has_pending_response"]
        for field in required_fields:
            if field not in summary:
                print(f"❌ Communication summary missing field: {field}")
                return False

        print(f"✅ Summary: {summary['total_messages']} messages, {summary['total_calls']} calls")
        return True

    def test_broker_notifications(self):
        print("\n🔔 TESTING BROKER NOTIFICATIONS")

        if not self.broker_token:
            print("❌ No broker token available for notification tests")
            return False

        auth_headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.broker_token}"
        }

        success, count_data = self.run_test("Get Notification Count", "GET", "notifications/count", 200, headers=auth_headers)
        if not success:
            return False

        if "unread_count" not in count_data:
            print("❌ Notification count missing unread_count field")
            return False

        print(f"✅ Unread notifications: {count_data['unread_count']}")

        success, notifications = self.run_test("Get All Notifications", "GET", "notifications", 200, headers=auth_headers)
        if not success:
            return False

        if not isinstance(notifications, list):
            print(f"❌ Expected list of notifications, got {type(notifications)}")
            return False

        print(f"✅ Retrieved {len(notifications)} notifications")

        success, unread_notifications = self.run_test("Get Unread Notifications", "GET", "notifications?unread_only=true", 200, headers=auth_headers)
        if not success:
            return False

        print(f"✅ Retrieved {len(unread_notifications)} unread notifications")
        return True

    def test_message_read_status(self):
        print("\n👁️ TESTING MESSAGE READ STATUS")

        if not self.test_message_id:
            print("❌ No test message ID available")
            return False

        success, read_response = self.run_test("Mark Message Read", "PATCH", f"messages/{self.test_message_id}/read", 200)
        if not success:
            return False

        if not read_response.get("success"):
            print("❌ Mark message read did not return success=true")
            return False

        print("✅ Message marked as read successfully")
        return True


def main():
    print("🚗 The VEST API Testing Suite")
    print("=" * 50)

    tester = VestAPITester()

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
        ("Broker Authentication", tester.test_broker_authentication),
        ("Client Messages", tester.test_client_messages),
        ("Broker Responses", tester.test_broker_responses),
        ("Message Threads", tester.test_message_threads),
        ("Call Logging", tester.test_call_logging),
        ("Communication Summary", tester.test_communication_summary),
        ("Broker Notifications", tester.test_broker_notifications),
        ("Message Read Status", tester.test_message_read_status),
    ]

    failed_tests = []

    for test_name, test_func in tests:
        print(f"\n{'='*20} {test_name} {'='*20}")
        try:
            ok = test_func()
            if not ok:
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            failed_tests.append(test_name)

    print(f"\n{'='*50}")
    print("📊 FINAL RESULTS")
    print(f"{'='*50}")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    if tester.tests_run > 0:
        print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")

    if failed_tests:
        print(f"\n❌ Failed test categories: {', '.join(failed_tests)}")
        return 1

    print("\n✅ All test categories passed!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
