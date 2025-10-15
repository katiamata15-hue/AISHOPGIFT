from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from bson import ObjectId
from datetime import datetime

from ..database import get_collection
from ..models import (
    GiftList, GiftListCreate, GiftListUpdate, GiftListResponse,
    SavedGift, SavedGiftCreate, SavedGiftUpdate, SavedGiftResponse,
    User
)
from ..auth import get_current_active_user

router = APIRouter()

@router.get("/", response_model=List[GiftListResponse])
async def get_gift_lists(current_user: User = Depends(get_current_active_user)):
    """Get all gift lists for the current user"""
    gift_lists_collection = await get_collection("gift_lists")
    gift_lists_cursor = gift_lists_collection.find({"user_id": current_user.id})
    gift_lists = []
    
    async for gift_list_data in gift_lists_cursor:
        gift_lists.append(GiftListResponse(
            id=str(gift_list_data["_id"]),
            name=gift_list_data["name"],
            description=gift_list_data.get("description"),
            occasion=gift_list_data.get("occasion"),
            target_budget=gift_list_data["target_budget"],
            recipients=[str(recipient_id) for recipient_id in gift_list_data.get("recipients", [])],
            created_at=gift_list_data["created_at"],
            updated_at=gift_list_data["updated_at"]
        ))
    
    return gift_lists

@router.post("/", response_model=GiftListResponse, status_code=status.HTTP_201_CREATED)
async def create_gift_list(
    gift_list_data: GiftListCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Create a new gift list"""
    gift_lists_collection = await get_collection("gift_lists")
    
    gift_list = GiftList(
        user_id=current_user.id,
        **gift_list_data.dict()
    )
    
    result = await gift_lists_collection.insert_one(gift_list.dict(by_alias=True))
    gift_list.id = result.inserted_id
    
    return GiftListResponse(
        id=str(gift_list.id),
        name=gift_list.name,
        description=gift_list.description,
        occasion=gift_list.occasion,
        target_budget=gift_list.target_budget,
        recipients=[str(recipient_id) for recipient_id in gift_list.recipients],
        created_at=gift_list.created_at,
        updated_at=gift_list.updated_at
    )

@router.get("/{gift_list_id}", response_model=GiftListResponse)
async def get_gift_list(
    gift_list_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific gift list by ID"""
    if not ObjectId.is_valid(gift_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    gift_list_data = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not gift_list_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    return GiftListResponse(
        id=str(gift_list_data["_id"]),
        name=gift_list_data["name"],
        description=gift_list_data.get("description"),
        occasion=gift_list_data.get("occasion"),
        target_budget=gift_list_data["target_budget"],
        recipients=[str(recipient_id) for recipient_id in gift_list_data.get("recipients", [])],
        created_at=gift_list_data["created_at"],
        updated_at=gift_list_data["updated_at"]
    )

@router.put("/{gift_list_id}", response_model=GiftListResponse)
async def update_gift_list(
    gift_list_id: str,
    gift_list_update: GiftListUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update a gift list"""
    if not ObjectId.is_valid(gift_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    
    # Check if gift list exists and belongs to user
    existing_gift_list = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not existing_gift_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    # Prepare update data
    update_data = {k: v for k, v in gift_list_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    # Update gift list
    await gift_lists_collection.update_one(
        {"_id": ObjectId(gift_list_id)},
        {"$set": update_data}
    )
    
    # Get updated gift list
    updated_gift_list = await gift_lists_collection.find_one({"_id": ObjectId(gift_list_id)})
    
    return GiftListResponse(
        id=str(updated_gift_list["_id"]),
        name=updated_gift_list["name"],
        description=updated_gift_list.get("description"),
        occasion=updated_gift_list.get("occasion"),
        target_budget=updated_gift_list["target_budget"],
        recipients=[str(recipient_id) for recipient_id in updated_gift_list.get("recipients", [])],
        created_at=updated_gift_list["created_at"],
        updated_at=updated_gift_list["updated_at"]
    )

@router.delete("/{gift_list_id}")
async def delete_gift_list(
    gift_list_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Delete a gift list"""
    if not ObjectId.is_valid(gift_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    saved_gifts_collection = await get_collection("saved_gifts")
    
    # Check if gift list exists and belongs to user
    existing_gift_list = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not existing_gift_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    # Delete all saved gifts for this list
    await saved_gifts_collection.delete_many({"gift_list_id": ObjectId(gift_list_id)})
    
    # Delete gift list
    await gift_lists_collection.delete_one({"_id": ObjectId(gift_list_id)})
    
    return {"message": "Gift list deleted successfully"}

@router.post("/{gift_list_id}/recipients")
async def add_recipient_to_gift_list(
    gift_list_id: str,
    recipient_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Add a recipient to a gift list"""
    if not ObjectId.is_valid(gift_list_id) or not ObjectId.is_valid(recipient_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID or recipient ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    recipients_collection = await get_collection("recipients")
    
    # Check if gift list exists and belongs to user
    gift_list = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not gift_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    # Check if recipient exists and belongs to user
    recipient = await recipients_collection.find_one({
        "_id": ObjectId(recipient_id),
        "user_id": current_user.id
    })
    
    if not recipient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipient not found"
        )
    
    # Add recipient to gift list if not already present
    await gift_lists_collection.update_one(
        {"_id": ObjectId(gift_list_id)},
        {
            "$addToSet": {"recipients": ObjectId(recipient_id)},
            "$set": {"updated_at": datetime.utcnow()}
        }
    )
    
    return {"message": "Recipient added to gift list successfully"}

@router.delete("/{gift_list_id}/recipients/{recipient_id}")
async def remove_recipient_from_gift_list(
    gift_list_id: str,
    recipient_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Remove a recipient from a gift list"""
    if not ObjectId.is_valid(gift_list_id) or not ObjectId.is_valid(recipient_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID or recipient ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    saved_gifts_collection = await get_collection("saved_gifts")
    
    # Check if gift list exists and belongs to user
    gift_list = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not gift_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    # Remove recipient from gift list
    await gift_lists_collection.update_one(
        {"_id": ObjectId(gift_list_id)},
        {
            "$pull": {"recipients": ObjectId(recipient_id)},
            "$set": {"updated_at": datetime.utcnow()}
        }
    )
    
    # Remove all saved gifts for this recipient in this list
    await saved_gifts_collection.delete_many({
        "gift_list_id": ObjectId(gift_list_id),
        "recipient_id": ObjectId(recipient_id)
    })
    
    return {"message": "Recipient removed from gift list successfully"}

@router.post("/{gift_list_id}/gifts", response_model=SavedGiftResponse, status_code=status.HTTP_201_CREATED)
async def add_gift_to_list(
    gift_list_id: str,
    gift_data: SavedGiftCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Add a gift to a gift list"""
    if not ObjectId.is_valid(gift_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    saved_gifts_collection = await get_collection("saved_gifts")
    
    # Check if gift list exists and belongs to user
    gift_list = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not gift_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    # Create saved gift
    saved_gift = SavedGift(**gift_data.dict())
    result = await saved_gifts_collection.insert_one(saved_gift.dict(by_alias=True))
    saved_gift.id = result.inserted_id
    
    return SavedGiftResponse(
        id=str(saved_gift.id),
        gift_list_id=str(saved_gift.gift_list_id),
        product_id=str(saved_gift.product_id),
        recipient_id=str(saved_gift.recipient_id),
        notes=saved_gift.notes,
        priority=saved_gift.priority,
        purchased=saved_gift.purchased,
        added_at=saved_gift.added_at
    )

@router.put("/{gift_list_id}/gifts/{gift_id}", response_model=SavedGiftResponse)
async def update_gift(
    gift_list_id: str,
    gift_id: str,
    gift_update: SavedGiftUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update a gift in a gift list"""
    if not ObjectId.is_valid(gift_list_id) or not ObjectId.is_valid(gift_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID or gift ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    saved_gifts_collection = await get_collection("saved_gifts")
    
    # Check if gift list exists and belongs to user
    gift_list = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not gift_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    # Check if gift exists
    existing_gift = await saved_gifts_collection.find_one({
        "_id": ObjectId(gift_id),
        "gift_list_id": ObjectId(gift_list_id)
    })
    
    if not existing_gift:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift not found"
        )
    
    # Prepare update data
    update_data = {k: v for k, v in gift_update.dict().items() if v is not None}
    
    # Update gift
    await saved_gifts_collection.update_one(
        {"_id": ObjectId(gift_id)},
        {"$set": update_data}
    )
    
    # Get updated gift
    updated_gift = await saved_gifts_collection.find_one({"_id": ObjectId(gift_id)})
    
    return SavedGiftResponse(
        id=str(updated_gift["_id"]),
        gift_list_id=str(updated_gift["gift_list_id"]),
        product_id=str(updated_gift["product_id"]),
        recipient_id=str(updated_gift["recipient_id"]),
        notes=updated_gift.get("notes"),
        priority=updated_gift["priority"],
        purchased=updated_gift["purchased"],
        added_at=updated_gift["added_at"]
    )

@router.delete("/{gift_list_id}/gifts/{gift_id}")
async def remove_gift_from_list(
    gift_list_id: str,
    gift_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Remove a gift from a gift list"""
    if not ObjectId.is_valid(gift_list_id) or not ObjectId.is_valid(gift_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid gift list ID or gift ID"
        )
    
    gift_lists_collection = await get_collection("gift_lists")
    saved_gifts_collection = await get_collection("saved_gifts")
    
    # Check if gift list exists and belongs to user
    gift_list = await gift_lists_collection.find_one({
        "_id": ObjectId(gift_list_id),
        "user_id": current_user.id
    })
    
    if not gift_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift list not found"
        )
    
    # Check if gift exists
    existing_gift = await saved_gifts_collection.find_one({
        "_id": ObjectId(gift_id),
        "gift_list_id": ObjectId(gift_list_id)
    })
    
    if not existing_gift:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Gift not found"
        )
    
    # Delete gift
    await saved_gifts_collection.delete_one({"_id": ObjectId(gift_id)})
    
    return {"message": "Gift removed from list successfully"}