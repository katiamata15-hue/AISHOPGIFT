from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from bson import ObjectId
from datetime import datetime

from ..database import get_collection
from ..models import (
    Recipient, RecipientCreate, RecipientUpdate, RecipientResponse, User
)
from ..auth import get_current_active_user

router = APIRouter()

@router.get("/", response_model=List[RecipientResponse])
async def get_recipients(current_user: User = Depends(get_current_active_user)):
    """Get all recipients for the current user"""
    recipients_collection = await get_collection("recipients")
    recipients_cursor = recipients_collection.find({"user_id": current_user.id})
    recipients = []
    
    async for recipient_data in recipients_cursor:
        recipients.append(RecipientResponse(
            id=str(recipient_data["_id"]),
            name=recipient_data["name"],
            relationship=recipient_data["relationship"],
            age=recipient_data.get("age"),
            gender=recipient_data.get("gender"),
            interests=recipient_data.get("interests", []),
            hobbies=recipient_data.get("hobbies", []),
            personality=recipient_data.get("personality", []),
            style=recipient_data.get("style", []),
            budget_min=recipient_data["budget_min"],
            budget_max=recipient_data["budget_max"],
            occasion=recipient_data.get("occasion"),
            notes=recipient_data.get("notes"),
            profile_picture=recipient_data.get("profile_picture"),
            profile_picture_source=recipient_data.get("profile_picture_source"),
            created_at=recipient_data["created_at"],
            updated_at=recipient_data["updated_at"]
        ))
    
    return recipients

@router.post("/", response_model=RecipientResponse, status_code=status.HTTP_201_CREATED)
async def create_recipient(
    recipient_data: RecipientCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Create a new recipient"""
    recipients_collection = await get_collection("recipients")
    
    recipient = Recipient(
        user_id=current_user.id,
        **recipient_data.dict()
    )
    
    result = await recipients_collection.insert_one(recipient.dict(by_alias=True))
    recipient.id = result.inserted_id
    
    return RecipientResponse(
        id=str(recipient.id),
        **recipient_data.dict(),
        created_at=recipient.created_at,
        updated_at=recipient.updated_at
    )

@router.get("/{recipient_id}", response_model=RecipientResponse)
async def get_recipient(
    recipient_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific recipient by ID"""
    if not ObjectId.is_valid(recipient_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid recipient ID"
        )
    
    recipients_collection = await get_collection("recipients")
    recipient_data = await recipients_collection.find_one({
        "_id": ObjectId(recipient_id),
        "user_id": current_user.id
    })
    
    if not recipient_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient not found"
        )
    
    return RecipientResponse(
        id=str(recipient_data["_id"]),
        name=recipient_data["name"],
        relationship=recipient_data["relationship"],
        age=recipient_data.get("age"),
        gender=recipient_data.get("gender"),
        interests=recipient_data.get("interests", []),
        hobbies=recipient_data.get("hobbies", []),
        personality=recipient_data.get("personality", []),
        style=recipient_data.get("style", []),
        budget_min=recipient_data["budget_min"],
        budget_max=recipient_data["budget_max"],
        occasion=recipient_data.get("occasion"),
        notes=recipient_data.get("notes"),
        profile_picture=recipient_data.get("profile_picture"),
        profile_picture_source=recipient_data.get("profile_picture_source"),
        created_at=recipient_data["created_at"],
        updated_at=recipient_data["updated_at"]
    )

@router.put("/{recipient_id}", response_model=RecipientResponse)
async def update_recipient(
    recipient_id: str,
    recipient_update: RecipientUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update a recipient"""
    if not ObjectId.is_valid(recipient_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid recipient ID"
        )
    
    recipients_collection = await get_collection("recipients")
    
    # Check if recipient exists and belongs to user
    existing_recipient = await recipients_collection.find_one({
        "_id": ObjectId(recipient_id),
        "user_id": current_user.id
    })
    
    if not existing_recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient not found"
        )
    
    # Prepare update data
    update_data = {k: v for k, v in recipient_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    # Update recipient
    await recipients_collection.update_one(
        {"_id": ObjectId(recipient_id)},
        {"$set": update_data}
    )
    
    # Get updated recipient
    updated_recipient = await recipients_collection.find_one({"_id": ObjectId(recipient_id)})
    
    return RecipientResponse(
        id=str(updated_recipient["_id"]),
        name=updated_recipient["name"],
        relationship=updated_recipient["relationship"],
        age=updated_recipient.get("age"),
        gender=updated_recipient.get("gender"),
        interests=updated_recipient.get("interests", []),
        hobbies=updated_recipient.get("hobbies", []),
        personality=updated_recipient.get("personality", []),
        style=updated_recipient.get("style", []),
        budget_min=updated_recipient["budget_min"],
        budget_max=updated_recipient["budget_max"],
        occasion=updated_recipient.get("occasion"),
        notes=updated_recipient.get("notes"),
        profile_picture=updated_recipient.get("profile_picture"),
        profile_picture_source=updated_recipient.get("profile_picture_source"),
        created_at=updated_recipient["created_at"],
        updated_at=updated_recipient["updated_at"]
    )

@router.delete("/{recipient_id}")
async def delete_recipient(
    recipient_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Delete a recipient"""
    if not ObjectId.is_valid(recipient_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid recipient ID"
        )
    
    recipients_collection = await get_collection("recipients")
    
    # Check if recipient exists and belongs to user
    existing_recipient = await recipients_collection.find_one({
        "_id": ObjectId(recipient_id),
        "user_id": current_user.id
    })
    
    if not existing_recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient not found"
        )
    
    # Delete recipient
    await recipients_collection.delete_one({"_id": ObjectId(recipient_id)})
    
    return {"message": "Recipient deleted successfully"}