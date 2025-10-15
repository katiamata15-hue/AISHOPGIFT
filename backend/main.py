from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

from app.database import connect_to_mongo, close_mongo_connection
from app.routers import auth, recipients, products, gift_lists, shopping_lists, health

# Load environment variables
load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

# Create FastAPI app
app = FastAPI(
    title="GiftMind AI Backend",
    description="Backend API for GiftMind AI - Intelligent Gift Recommendation Platform",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers with /api/v1 prefix
app.include_router(health.router, prefix="/api/v1", tags=["health"])
app.include_router(auth.router, prefix="/api/v1/auth", tags=["authentication"])
app.include_router(recipients.router, prefix="/api/v1/recipients", tags=["recipients"])
app.include_router(products.router, prefix="/api/v1/products", tags=["products"])
app.include_router(gift_lists.router, prefix="/api/v1/gift-lists", tags=["gift-lists"])
app.include_router(shopping_lists.router, prefix="/api/v1/shopping-lists", tags=["shopping-lists"])

@app.get("/")
async def root():
    return {"message": "GiftMind AI Backend API", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)