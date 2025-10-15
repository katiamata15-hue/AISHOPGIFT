#!/usr/bin/env python3
"""
Startup script for GiftMind AI Backend
This script handles database seeding and server startup
"""

import asyncio
import os
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.seed_data import seed_products
from app.database import connect_to_mongo, close_mongo_connection

async def initialize_database():
    """Initialize database with sample data"""
    print("🔄 Connecting to MongoDB...")
    await connect_to_mongo()
    
    print("🌱 Seeding database with sample products...")
    await seed_products()
    
    print("✅ Database initialization complete!")
    await close_mongo_connection()

def start_server():
    """Start the FastAPI server"""
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    
    print(f"🚀 Starting GiftMind AI Backend on port {port}...")
    print(f"📖 API Documentation: http://localhost:{port}/docs")
    print(f"🔍 Health Check: http://localhost:{port}/api/v1/healthz")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        reload_dirs=[str(backend_dir)]
    )

async def main():
    """Main startup function"""
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == "seed":
            await initialize_database()
        elif command == "server":
            start_server()
        elif command == "dev":
            # Development mode: seed database then start server
            await initialize_database()
            start_server()
        else:
            print("Usage: python start.py [seed|server|dev]")
            print("  seed  - Initialize database with sample data")
            print("  server - Start the FastAPI server")
            print("  dev   - Seed database and start server (development mode)")
    else:
        # Default: start server only
        start_server()

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] in ["seed", "dev"]:
        asyncio.run(main())
    else:
        asyncio.run(main())