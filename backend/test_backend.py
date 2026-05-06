#!/usr/bin/env python3

import requests
import sys

def test_backend():
    """Test if backend is running and login endpoint works"""
    
    # Test basic connectivity
    try:
        response = requests.get('http://localhost:8000/', timeout=5)
        if response.status_code == 200:
            print("✓ Backend is running")
            print(f"  Response: {response.json()}")
        else:
            print(f"✗ Backend returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("✗ Backend is not running on port 8000")
        return False
    except Exception as e:
        print(f"✗ Backend connection error: {e}")
        return False
    
    # Test login endpoint
    try:
        login_data = {
            'username': 'demo@example.com',
            'password': 'demo123456'
        }
        response = requests.post(
            'http://localhost:8000/api/v1/auth/login',
            data=login_data,
            headers={'Content-Type': 'application/x-www-form-urlencoded'},
            timeout=5
        )
        
        if response.status_code == 200:
            print("✓ Login endpoint works")
            print(f"  Token received: {response.json().get('access_token', 'No token')[:20]}...")
            return True
        else:
            print(f"✗ Login failed with status {response.status_code}")
            print(f"  Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"✗ Login test error: {e}")
        return False

if __name__ == "__main__":
    print("Testing backend...")
    if test_backend():
        print("\n✓ All tests passed!")
        sys.exit(0)
    else:
        print("\n✗ Tests failed!")
        sys.exit(1)
