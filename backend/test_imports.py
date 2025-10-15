#!/usr/bin/env python3
"""
Simple test script to verify all imports work correctly
"""

try:
    print("Testing imports...")
    
    # Test FastAPI
    from fastapi import FastAPI
    print("✅ FastAPI imported successfully")
    
    # Test Motor (MongoDB async driver)
    from motor.motor_asyncio import AsyncIOMotorClient
    print("✅ Motor imported successfully")
    
    # Test Pydantic
    from pydantic import BaseModel
    print("✅ Pydantic imported successfully")
    
    # Test JWT
    from jose import jwt
    print("✅ python-jose imported successfully")
    
    # Test password hashing
    from passlib.context import CryptContext
    print("✅ Passlib imported successfully")
    
    # Test uvicorn
    import uvicorn
    print("✅ Uvicorn imported successfully")
    
    # Test our app modules
    from app.models import User, Product, Recipient
    print("✅ App models imported successfully")
    
    from app.database import connect_to_mongo
    print("✅ Database module imported successfully")
    
    from app.auth import get_password_hash
    print("✅ Auth module imported successfully")
    
    print("\n🎉 All imports successful! Backend is ready to run.")
    
except ImportError as e:
    print(f"❌ Import error: {e}")
    exit(1)
except Exception as e:
    print(f"❌ Unexpected error: {e}")
    exit(1)