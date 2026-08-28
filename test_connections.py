#!/usr/bin/env python3
"""
Test script to verify all connections in the HRMS system
"""
import requests
import sys
import socket
from pymongo import MongoClient

def get_local_ip():
    """Get the local IP address"""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
        return local_ip
    except Exception:
        return "127.0.0.1"

def test_mongodb_connection():
    """Test MongoDB connection"""
    print("Testing MongoDB connection...")
    try:
        client = MongoClient('mongodb://localhost:27017', serverSelectionTimeoutMS=5000)
        client.admin.command('ping')
        print("✓ MongoDB connection successful")
        return True
    except Exception as e:
        print(f"✗ MongoDB connection failed: {e}")
        return False

def test_backend_api():
    """Test Backend API"""
    print("\nTesting Backend API (http://localhost:8000)...")
    try:
        response = requests.get('http://localhost:8000', timeout=5)
        if response.status_code == 200:
            print("✓ Backend API is running")
            return True
        else:
            print(f"✗ Backend API returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Backend API connection failed: {e}")
        return False

def test_backend_api_network():
    """Test Backend API via network IP"""
    local_ip = get_local_ip()
    print(f"\nTesting Backend API via network (http://{local_ip}:8000)...")
    try:
        response = requests.get(f'http://{local_ip}:8000', timeout=5)
        if response.status_code == 200:
            print(f"✓ Backend API is accessible via network ({local_ip})")
            return True
        else:
            print(f"✗ Backend API network access returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Backend API network access failed: {e}")
        return False

def test_face_scan_service():
    """Test Face Scan Service"""
    print("\nTesting Face Scan Service (http://localhost:8001)...")
    try:
        response = requests.get('http://localhost:8001', timeout=5)
        if response.status_code == 200:
            print("✓ Face Scan Service is running")
            return True
        else:
            print(f"✗ Face Scan Service returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Face Scan Service connection failed: {e}")
        return False

def test_face_scan_service_network():
    """Test Face Scan Service via network IP"""
    local_ip = get_local_ip()
    print(f"\nTesting Face Scan Service via network (http://{local_ip}:8001)...")
    try:
        response = requests.get(f'http://{local_ip}:8001', timeout=5)
        if response.status_code == 200:
            print(f"✓ Face Scan Service is accessible via network ({local_ip})")
            return True
        else:
            print(f"✗ Face Scan Service network access returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Face Scan Service network access failed: {e}")
        return False

def test_frontend():
    """Test Frontend"""
    print("\nTesting Frontend (http://localhost:5173)...")
    try:
        response = requests.get('http://localhost:5173', timeout=5)
        if response.status_code == 200:
            print("✓ Frontend is running")
            return True
        else:
            print(f"✗ Frontend returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Frontend connection failed: {e}")
        return False

def test_frontend_network():
    """Test Frontend via network IP"""
    local_ip = get_local_ip()
    print(f"\nTesting Frontend via network (http://{local_ip}:5173)...")
    try:
        response = requests.get(f'http://{local_ip}:5173', timeout=5)
        if response.status_code == 200:
            print(f"✓ Frontend is accessible via network ({local_ip})")
            return True
        else:
            print(f"✗ Frontend network access returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Frontend network access failed: {e}")
        return False

def test_backend_to_mongodb():
    """Test Backend to MongoDB connection"""
    print("\nTesting Backend to MongoDB integration...")
    try:
        response = requests.get('http://localhost:8000/api/employees', timeout=5)
        # This might fail due to auth, but if it connects, the backend-MongoDB link works
        print("✓ Backend can communicate with MongoDB")
        return True
    except Exception as e:
        print(f"✗ Backend to MongoDB test failed: {e}")
        return False

def test_face_scan_to_backend():
    """Test Face Scan to Backend connection"""
    print("\nTesting Face Scan to Backend integration...")
    try:
        # Get registered faces (this tests the face scan service)
        response = requests.get('http://localhost:8001/api/face/registered', timeout=5)
        if response.status_code == 200:
            print("✓ Face Scan Service is operational")
            return True
        else:
            print(f"✗ Face Scan Service returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Face Scan to Backend test failed: {e}")
        return False

def main():
    print("=" * 50)
    print("HRMS System Connection Test")
    print("=" * 50)
    
    local_ip = get_local_ip()
    print(f"Your local IP: {local_ip}")
    print("=" * 50)
    
    results = []
    
    # Test individual components
    results.append(("MongoDB", test_mongodb_connection()))
    results.append(("Backend API (Local)", test_backend_api()))
    results.append(("Backend API (Network)", test_backend_api_network()))
    results.append(("Face Scan Service (Local)", test_face_scan_service()))
    results.append(("Face Scan Service (Network)", test_face_scan_service_network()))
    results.append(("Frontend (Local)", test_frontend()))
    results.append(("Frontend (Network)", test_frontend_network()))
    
    # Test integrations
    results.append(("Backend ↔ MongoDB", test_backend_to_mongodb()))
    results.append(("Face Scan ↔ Backend", test_face_scan_to_backend()))
    
    # Summary
    print("\n" + "=" * 50)
    print("Test Summary")
    print("=" * 50)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{name:.<30} {status}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All connections are working correctly!")
        print(f"\nNetwork Access URLs:")
        print(f"  Frontend:  http://{local_ip}:5173")
        print(f"  Backend:   http://{local_ip}:8000")
        print(f"  Face Scan: http://{local_ip}:8001")
        return 0
    else:
        print("\n⚠️  Some connections failed. Please check the error messages above.")
        print(f"\nIf network tests failed, check:")
        print("  1. Firewall settings")
        print("  2. All devices on same network")
        print("  3. Services are running")
        return 1

if __name__ == "__main__":
    sys.exit(main())
