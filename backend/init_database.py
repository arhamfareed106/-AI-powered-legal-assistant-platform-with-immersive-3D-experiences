"""
Database Initialization Script
Run this to set up the database with migrations
"""
import os
import sys
import subprocess
from pathlib import Path

def run_command(cmd, cwd=None):
    """Run a shell command and return output"""
    try:
        result = subprocess.run(
            cmd,
            shell=True,
            cwd=cwd,
            capture_output=True,
            text=True,
            timeout=30
        )
        return result.returncode == 0, result.stdout, result.stderr
    except Exception as e:
        return False, "", str(e)

def main():
    # Get backend directory
    backend_dir = Path(__file__).parent
    
    print("=" * 60)
    print("AI Lawyer Platform - Database Initialization")
    print("=" * 60)
    print()
    
    # Step 1: Check if alembic is installed
    print("Step 1: Checking Alembic installation...")
    success, stdout, stderr = run_command("alembic --version", cwd=backend_dir)
    if not success:
        print("❌ Alembic not found. Installing...")
        success, _, _ = run_command("pip install alembic", cwd=backend_dir)
        if not success:
            print("❌ Failed to install Alembic")
            return 1
    print("✅ Alembic is installed")
    print()
    
    # Step 2: Apply migrations
    print("Step 2: Applying database migrations...")
    success, stdout, stderr = run_command("alembic upgrade head", cwd=backend_dir)
    if success:
        print("✅ Migrations applied successfully")
        print(stdout)
    else:
        print("❌ Migration failed:")
        print(stderr)
        return 1
    print()
    
    # Step 3: Verify tables
    print("Step 3: Verifying database tables...")
    verify_code = """
import sqlite3
conn = sqlite3.connect('ailawyer.db')
cursor = conn.cursor()
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [t[0] for t in cursor.fetchall()]
conn.close()
expected = {'users', 'conversations', 'messages', 'documents', 'cases', 'consultations', 'payments'}
if expected.issubset(set(tables)):
    print('✅ All tables created:', ', '.join(sorted(tables)))
else:
    missing = expected - set(tables)
    print('❌ Missing tables:', ', '.join(missing))
    exit(1)
"""
    success, stdout, stderr = run_command(f'python -c "{verify_code}"', cwd=backend_dir)
    if success:
        print(stdout)
    else:
        print("❌ Table verification failed")
        print(stderr)
        return 1
    print()
    
    # Step 4: Show current migration status
    print("Step 4: Current migration status...")
    success, stdout, stderr = run_command("alembic current", cwd=backend_dir)
    if success:
        print(stdout)
    print()
    
    print("=" * 60)
    print("✅ Database initialization complete!")
    print("=" * 60)
    print()
    print("Next steps:")
    print("1. Start backend: python -m uvicorn app.main:app --reload")
    print("2. Test: curl http://localhost:8000/health")
    print("3. See COMPLETE_PLATFORM_EXECUTION_GUIDE.md for more")
    print()
    
    return 0

if __name__ == "__main__":
    sys.exit(main())
