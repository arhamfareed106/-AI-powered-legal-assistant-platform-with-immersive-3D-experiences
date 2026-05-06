#!/usr/bin/env python3

import subprocess
import time
import sys
import os
from threading import Thread

def start_backend():
    """Start the backend server"""
    print("Starting backend server...")
    backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
    
    try:
        # Change to backend directory
        os.chdir(backend_dir)
        
        # Start uvicorn server
        process = subprocess.Popen([
            sys.executable, '-m', 'uvicorn', 
            'app.main:app', 
            '--reload', 
            '--host', '0.0.0.0', 
            '--port', '8000'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        print("✓ Backend server started on http://localhost:8000")
        print("  API docs available at http://localhost:8000/docs")
        
        # Wait a bit for server to start
        time.sleep(3)
        
        return process
    except Exception as e:
        print(f"✗ Failed to start backend: {e}")
        return None

def start_frontend():
    """Start the frontend server"""
    print("Starting frontend server...")
    frontend_dir = os.path.join(os.path.dirname(__file__), 'frontend')
    
    try:
        # Change to frontend directory
        os.chdir(frontend_dir)
        
        # Start webpack dev server
        process = subprocess.Popen([
            'npx', 'webpack', 'serve', 
            '--mode', 'development', 
            '--port', '3000'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        print("✓ Frontend server started on http://localhost:3000")
        
        return process
    except Exception as e:
        print(f"✗ Failed to start frontend: {e}")
        return None

def main():
    print("🚀 Starting AI Lawyer Platform...")
    print("=" * 50)
    
    # Start backend
    backend_process = start_backend()
    
    # Start frontend
    frontend_process = start_frontend()
    
    if backend_process and frontend_process:
        print("\n✓ Both servers started successfully!")
        print("\n📝 Demo Login Credentials:")
        print("  Client: demo@example.com / demo123456")
        print("  Lawyer: lawyer@example.com / lawyer123456")
        print("  Admin: admin@example.com / admin123456")
        print("\n🌐 Access the application at: http://localhost:3000")
        print("\nPress Ctrl+C to stop both servers")
        
        try:
            # Keep the script running
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n\n🛑 Stopping servers...")
            if backend_process:
                backend_process.terminate()
            if frontend_process:
                frontend_process.terminate()
            print("✓ Servers stopped")
    else:
        print("\n✗ Failed to start servers")
        sys.exit(1)

if __name__ == "__main__":
    main()
