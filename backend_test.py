#!/usr/bin/env python3
"""
CampusCare Backend API Testing Suite
Tests all backend endpoints for the campus healthcare coordination system
"""

import requests
import sys
import json
from datetime import datetime

class CampusCareAPITester:
    def __init__(self, base_url="https://medconnect-225.preview.emergentagent.com"):
        self.base_url = base_url
        self.tokens = {}  # Store tokens for different roles
        self.users = {}   # Store user data for different roles
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.test_student_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, role=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if role and role in self.tokens:
            headers['Authorization'] = f'Bearer {self.tokens[role]}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.text else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Response: {response.text}")
                self.failed_tests.append(f"{name}: Expected {expected_status}, got {response.status_code}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append(f"{name}: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_login(self, email, password, role):
        """Test login for a specific role"""
        success, response = self.run_test(
            f"Login ({role})",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password, "role": role}
        )
        if success and 'token' in response:
            self.tokens[role] = response['token']
            self.users[role] = response['user']
            return True
        return False

    def test_teacher_endpoints(self):
        """Test teacher-specific endpoints"""
        print("\n📚 Testing Teacher Endpoints...")
        
        # Test creating ambulance request
        request_data = {
            "studentRegNo": "CS2021001",
            "classRoom": "Room 101",
            "emergencyType": "Fainting",
            "severity": "Critical",
            "additionalNotes": "Student collapsed during lecture"
        }
        
        success, response = self.run_test(
            "Teacher - Create Ambulance Request",
            "POST",
            "teacher/ambulance-request",
            200,
            data=request_data,
            role="teacher"
        )
        
        request_id = None
        if success and 'requestId' in response:
            request_id = response['requestId']
        
        # Test getting teacher's requests
        self.run_test(
            "Teacher - Get Requests",
            "GET",
            "teacher/requests",
            200,
            role="teacher"
        )
        
        # Test getting specific request
        if request_id:
            self.run_test(
                "Teacher - Get Specific Request",
                "GET",
                f"teacher/request/{request_id}",
                200,
                role="teacher"
            )

    def test_warden_endpoints(self):
        """Test warden-specific endpoints"""
        print("\n🏠 Testing Warden Endpoints...")
        
        # Test creating ambulance request
        request_data = {
            "studentRegNo": "CS2021002",
            "hostelName": "Hostel A Block 3",
            "symptoms": "Fever",
            "emergencyLevel": "Normal",
            "additionalNotes": "High fever since morning"
        }
        
        success, response = self.run_test(
            "Warden - Create Ambulance Request",
            "POST",
            "warden/ambulance-request",
            200,
            data=request_data,
            role="warden"
        )
        
        request_id = None
        if success and 'requestId' in response:
            request_id = response['requestId']
        
        # Test getting warden's requests
        self.run_test(
            "Warden - Get Requests",
            "GET",
            "warden/requests",
            200,
            role="warden"
        )
        
        # Test getting specific request
        if request_id:
            self.run_test(
                "Warden - Get Specific Request",
                "GET",
                f"warden/request/{request_id}",
                200,
                role="warden"
            )

    def test_hospital_endpoints(self):
        """Test hospital-specific endpoints"""
        print("\n🏥 Testing Hospital Endpoints...")
        
        # Test getting patient queue
        success, response = self.run_test(
            "Hospital - Get Patient Queue",
            "GET",
            "hospital/queue",
            200,
            role="hospital"
        )
        
        # Test getting all requests
        success, response = self.run_test(
            "Hospital - Get All Requests",
            "GET",
            "hospital/all-requests",
            200,
            role="hospital"
        )
        
        # Get a request ID for testing status update
        request_id = None
        if success and response and len(response) > 0:
            request_id = response[0].get('requestId')
        
        # Test getting specific request details
        if request_id:
            self.run_test(
                "Hospital - Get Request Details",
                "GET",
                f"hospital/request/{request_id}",
                200,
                role="hospital"
            )
            
            # Test updating request status
            status_data = {
                "status": "Ambulance Dispatched",
                "diagnosis": "Initial assessment completed",
                "treatmentDetails": "Patient being transported",
                "hospitalNotes": "Vitals stable"
            }
            
            self.run_test(
                "Hospital - Update Request Status",
                "PATCH",
                f"hospital/request/{request_id}/status",
                200,
                data=status_data,
                role="hospital"
            )

    def test_admin_endpoints(self):
        """Test admin-specific endpoints"""
        print("\n👑 Testing Admin Endpoints...")
        
        # Test getting dashboard stats
        self.run_test(
            "Admin - Get Dashboard Stats",
            "GET",
            "admin/stats",
            200,
            role="admin"
        )
        
        # Test getting all users
        self.run_test(
            "Admin - Get All Users",
            "GET",
            "admin/users",
            200,
            role="admin"
        )
        
        # Test creating a new user
        user_data = {
            "userId": f"TEST{datetime.now().strftime('%H%M%S')}",
            "name": "Test User",
            "email": f"test{datetime.now().strftime('%H%M%S')}@campus.edu",
            "password": "password123",
            "role": "teacher",
            "department": "Computer Science"
        }
        
        success, response = self.run_test(
            "Admin - Create User",
            "POST",
            "admin/users",
            200,
            data=user_data,
            role="admin"
        )
        
        # Test getting all students
        self.run_test(
            "Admin - Get All Students",
            "GET",
            "admin/students",
            200,
            role="admin"
        )
        
        # Test creating a new student
        student_data = {
            "registrationNumber": f"TEST{datetime.now().strftime('%H%M%S')}",
            "name": "Test Student",
            "department": "Computer Science",
            "year": "2021",
            "hostel": "Test Hostel",
            "roomNumber": "T101",
            "phoneNumber": "9876543210",
            "emergencyContact": "9876543211",
            "bloodGroup": "O+",
            "medicalHistory": "None"
        }
        
        success, response = self.run_test(
            "Admin - Create Student",
            "POST",
            "admin/students",
            200,
            data=student_data,
            role="admin"
        )
        
        if success:
            self.test_student_id = student_data["registrationNumber"]
        
        # Test getting all requests
        self.run_test(
            "Admin - Get All Requests",
            "GET",
            "admin/requests",
            200,
            role="admin"
        )
        
        # Test getting audit logs
        self.run_test(
            "Admin - Get Audit Logs",
            "GET",
            "admin/logs",
            200,
            role="admin"
        )
        
        # Clean up - delete test user and student
        if user_data["userId"]:
            self.run_test(
                "Admin - Delete Test User",
                "DELETE",
                f"admin/users/{user_data['userId']}",
                200,
                role="admin"
            )
        
        if self.test_student_id:
            self.run_test(
                "Admin - Delete Test Student",
                "DELETE",
                f"admin/students/{self.test_student_id}",
                200,
                role="admin"
            )

    def test_student_endpoints(self):
        """Test student lookup endpoints"""
        print("\n👨‍🎓 Testing Student Endpoints...")
        
        # Test getting student by registration number
        self.run_test(
            "Student - Get by Registration Number",
            "GET",
            "student/CS2021001",
            200
        )
        
        # Test getting non-existent student
        self.run_test(
            "Student - Get Non-existent Student",
            "GET",
            "student/INVALID123",
            404
        )

    def test_unauthorized_access(self):
        """Test unauthorized access scenarios"""
        print("\n🔒 Testing Unauthorized Access...")
        
        # Test accessing teacher endpoint without token
        self.run_test(
            "Unauthorized - Teacher Endpoint",
            "GET",
            "teacher/requests",
            401
        )
        
        # Test accessing admin endpoint with teacher token
        self.run_test(
            "Unauthorized - Admin Endpoint with Teacher Token",
            "GET",
            "admin/users",
            403,
            role="teacher"
        )

def main():
    """Main test execution"""
    print("🏥 CampusCare Backend API Testing Suite")
    print("=" * 50)
    
    tester = CampusCareAPITester()
    
    # Test health check first
    success, _ = tester.test_health_check()
    if not success:
        print("❌ Health check failed. Backend may not be running.")
        return 1
    
    # Test login for all roles
    credentials = {
        "admin": ("admin@campus.edu", "password123"),
        "teacher": ("sarah.j@campus.edu", "password123"),
        "warden": ("robert.s@campus.edu", "password123"),
        "hospital": ("emily.w@campus.edu", "password123")
    }
    
    print("\n🔐 Testing Authentication...")
    for role, (email, password) in credentials.items():
        success = tester.test_login(email, password, role)
        if not success:
            print(f"❌ Failed to login as {role}. Skipping {role} tests.")
    
    # Test role-specific endpoints
    if "teacher" in tester.tokens:
        tester.test_teacher_endpoints()
    
    if "warden" in tester.tokens:
        tester.test_warden_endpoints()
    
    if "hospital" in tester.tokens:
        tester.test_hospital_endpoints()
    
    if "admin" in tester.tokens:
        tester.test_admin_endpoints()
    
    # Test student endpoints (no auth required)
    tester.test_student_endpoints()
    
    # Test unauthorized access
    tester.test_unauthorized_access()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for test in tester.failed_tests:
            print(f"   - {test}")
    
    success_rate = (tester.tests_passed / tester.tests_run) * 100 if tester.tests_run > 0 else 0
    print(f"\n✅ Success Rate: {success_rate:.1f}%")
    
    return 0 if success_rate >= 80 else 1

if __name__ == "__main__":
    sys.exit(main())