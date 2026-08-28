import requests
import os
import socket
from dotenv import load_dotenv

load_dotenv()

def get_local_ip():
    """Get the local IP address of the machine"""
    try:
        # Connect to a public DNS server to get local IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
        return local_ip
    except Exception:
        return "127.0.0.1"

# Backend API configuration
# Node.js backend now instead of Python
BACKEND_API_URL = os.getenv("BACKEND_API_URL", f"http://{get_local_ip()}:8000")
BACKEND_API_KEY = os.getenv("BACKEND_API_KEY", "")

class BackendClient:
    """Client to communicate with the main HRMS backend"""
    
    def __init__(self):
        self.base_url = BACKEND_API_URL
        self.api_key = BACKEND_API_KEY
        print(f"Backend client initialized with URL: {self.base_url}")
    
    def _get_headers(self):
        headers = {
            "Content-Type": "application/json"
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers
    
    def verify_employee(self, employee_id: str) -> bool:
        """Verify if employee exists in the system (Node.js backend)"""
        try:
            response = requests.get(
                f"{self.base_url}/api/employees/{employee_id}",
                headers=self._get_headers(),
                timeout=10
            )
            return response.status_code == 200
        except Exception as e:
            print(f"Error verifying employee: {e}")
            return False
    
    def mark_attendance(self, employee_id: str, method: str = "face_scan") -> dict:
        """Mark attendance for an employee (Node.js backend)"""
        try:
            from datetime import datetime
            attendance_data = {
                "employeeId": employee_id,  # Node.js uses camelCase
                "checkIn": datetime.utcnow().isoformat(),
                "date": datetime.utcnow().isoformat(),
                "status": "present",
                "method": method
            }
            
            response = requests.post(
                f"{self.base_url}/api/attendance",
                json=attendance_data,
                headers=self._get_headers(),
                timeout=10
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                return {"error": f"Failed to mark attendance: {response.text}"}
        except Exception as e:
            print(f"Error marking attendance: {e}")
            return {"error": str(e)}
    
    def update_employee_face_data(self, employee_id: str, face_data: str) -> dict:
        """Update employee face data in the main backend (Node.js)"""
        try:
            update_data = {
                "faceDataEncoded": face_data  # Node.js uses camelCase
            }
            
            response = requests.put(
                f"{self.base_url}/api/employees/{employee_id}",
                json=update_data,
                headers=self._get_headers(),
                timeout=10
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                return {"error": f"Failed to update face data: {response.text}"}
        except Exception as e:
            print(f"Error updating face data: {e}")
            return {"error": str(e)}

# Global backend client instance
backend_client = BackendClient()
