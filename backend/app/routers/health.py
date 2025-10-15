from fastapi import APIRouter, HTTPException
from datetime import datetime
from ..database import get_database
from ..models import HealthResponse

router = APIRouter()

@router.get("/healthz", response_model=HealthResponse)
async def health_check():
    """Health check endpoint with database connectivity status"""
    try:
        # Test database connection
        database = await get_database()
        await database.command('ping')
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    return HealthResponse(
        status="healthy" if db_status == "connected" else "unhealthy",
        database=db_status,
        timestamp=datetime.utcnow()
    )