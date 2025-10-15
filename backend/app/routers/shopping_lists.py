from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from bson import ObjectId
from datetime import datetime

from ..database import get_collection
from ..models import (
    ShoppingList, ShoppingListCreate, ShoppingListUpdate, ShoppingListResponse,
    ShoppingListItem, ShoppingListItemCreate, ShoppingListItemUpdate, ShoppingListItemResponse,
    User
)
from ..auth import get_current_active_user

router = APIRouter()

@router.get("/", response_model=List[ShoppingListResponse])
async def get_shopping_lists(current_user: User = Depends(get_current_active_user)):
    """Get all shopping lists for the current user"""
    shopping_lists_collection = await get_collection("shopping_lists")
    shopping_lists_cursor = shopping_lists_collection.find({"user_id": current_user.id})
    shopping_lists = []
    
    async for shopping_list_data in shopping_lists_cursor:
        shopping_lists.append(ShoppingListResponse(
            id=str(shopping_list_data["_id"]),
            name=shopping_list_data["name"],
            description=shopping_list_data.get("description"),
            color=shopping_list_data.get("color"),
            created_at=shopping_list_data["created_at"],
            updated_at=shopping_list_data["updated_at"]
        ))
    
    return shopping_lists

@router.post("/", response_model=ShoppingListResponse, status_code=status.HTTP_201_CREATED)
async def create_shopping_list(
    shopping_list_data: ShoppingListCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Create a new shopping list"""
    shopping_lists_collection = await get_collection("shopping_lists")
    
    shopping_list = ShoppingList(
        user_id=current_user.id,
        **shopping_list_data.dict()
    )
    
    result = await shopping_lists_collection.insert_one(shopping_list.dict(by_alias=True))
    shopping_list.id = result.inserted_id
    
    return ShoppingListResponse(
        id=str(shopping_list.id),
        name=shopping_list.name,
        description=shopping_list.description,
        color=shopping_list.color,
        created_at=shopping_list.created_at,
        updated_at=shopping_list.updated_at
    )

@router.get("/{shopping_list_id}", response_model=ShoppingListResponse)
async def get_shopping_list(
    shopping_list_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific shopping list by ID"""
    if not ObjectId.is_valid(shopping_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid shopping list ID"
        )
    
    shopping_lists_collection = await get_collection("shopping_lists")
    shopping_list_data = await shopping_lists_collection.find_one({
        "_id": ObjectId(shopping_list_id),
        "user_id": current_user.id
    })
    
    if not shopping_list_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shopping list not found"
        )
    
    return ShoppingListResponse(
        id=str(shopping_list_data["_id"]),
        name=shopping_list_data["name"],
        description=shopping_list_data.get("description"),
        color=shopping_list_data.get("color"),
        created_at=shopping_list_data["created_at"],
        updated_at=shopping_list_data["updated_at"]
    )

@router.put("/{shopping_list_id}", response_model=ShoppingListResponse)
async def update_shopping_list(
    shopping_list_id: str,
    shopping_list_update: ShoppingListUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update a shopping list"""
    if not ObjectId.is_valid(shopping_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid shopping list ID"
        )
    
    shopping_lists_collection = await get_collection("shopping_lists")
    
    # Check if shopping list exists and belongs to user
    existing_shopping_list = await shopping_lists_collection.find_one({
        "_id": ObjectId(shopping_list_id),
        "user_id": current_user.id
    })
    
    if not existing_shopping_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shopping list not found"
        )
    
    # Prepare update data
    update_data = {k: v for k, v in shopping_list_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    # Update shopping list
    await shopping_lists_collection.update_one(
        {"_id": ObjectId(shopping_list_id)},
        {"$set": update_data}
    )
    
    # Get updated shopping list
    updated_shopping_list = await shopping_lists_collection.find_one({"_id": ObjectId(shopping_list_id)})
    
    return ShoppingListResponse(
        id=str(updated_shopping_list["_id"]),
        name=updated_shopping_list["name"],
        description=updated_shopping_list.get("description"),
        color=updated_shopping_list.get("color"),
        created_at=updated_shopping_list["created_at"],
        updated_at=updated_shopping_list["updated_at"]
    )

@router.delete("/{shopping_list_id}")
async def delete_shopping_list(
    shopping_list_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Delete a shopping list"""
    if not ObjectId.is_valid(shopping_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid shopping list ID"
        )
    
    shopping_lists_collection = await get_collection("shopping_lists")
    shopping_list_items_collection = await get_collection("shopping_list_items")
    
    # Check if shopping list exists and belongs to user
    existing_shopping_list = await shopping_lists_collection.find_one({
        "_id": ObjectId(shopping_list_id),
        "user_id": current_user.id
    })
    
    if not existing_shopping_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shopping list not found"
        )
    
    # Delete all items for this shopping list
    await shopping_list_items_collection.delete_many({"shopping_list_id": ObjectId(shopping_list_id)})
    
    # Delete shopping list
    await shopping_lists_collection.delete_one({"_id": ObjectId(shopping_list_id)})
    
    return {"message": "Shopping list deleted successfully"}

@router.post("/{shopping_list_id}/items", response_model=ShoppingListItemResponse, status_code=status.HTTP_201_CREATED)
async def add_item_to_shopping_list(
    shopping_list_id: str,
    item_data: ShoppingListItemCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Add an item to a shopping list"""
    if not ObjectId.is_valid(shopping_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid shopping list ID"
        )
    
    shopping_lists_collection = await get_collection("shopping_lists")
    shopping_list_items_collection = await get_collection("shopping_list_items")
    
    # Check if shopping list exists and belongs to user
    shopping_list = await shopping_lists_collection.find_one({
        "_id": ObjectId(shopping_list_id),
        "user_id": current_user.id
    })
    
    if not shopping_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shopping list not found"
        )
    
    # Create shopping list item
    shopping_list_item = ShoppingListItem(**item_data.dict())
    result = await shopping_list_items_collection.insert_one(shopping_list_item.dict(by_alias=True))
    shopping_list_item.id = result.inserted_id
    
    return ShoppingListItemResponse(
        id=str(shopping_list_item.id),
        shopping_list_id=str(shopping_list_item.shopping_list_id),
        name=shopping_list_item.name,
        quantity=shopping_list_item.quantity,
        price=shopping_list_item.price,
        category=shopping_list_item.category,
        completed=shopping_list_item.completed,
        product_id=str(shopping_list_item.product_id) if shopping_list_item.product_id else None,
        notes=shopping_list_item.notes,
        added_at=shopping_list_item.added_at
    )

@router.get("/{shopping_list_id}/items", response_model=List[ShoppingListItemResponse])
async def get_shopping_list_items(
    shopping_list_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get all items for a shopping list"""
    if not ObjectId.is_valid(shopping_list_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid shopping list ID"
        )
    
    shopping_lists_collection = await get_collection("shopping_lists")
    shopping_list_items_collection = await get_collection("shopping_list_items")
    
    # Check if shopping list exists and belongs to user
    shopping_list = await shopping_lists_collection.find_one({
        "_id": ObjectId(shopping_list_id),
        "user_id": current_user.id
    })
    
    if not shopping_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shopping list not found"
        )
    
    # Get items for this shopping list
    items_cursor = shopping_list_items_collection.find({"shopping_list_id": ObjectId(shopping_list_id)})
    items = []
    
    async for item_data in items_cursor:
        items.append(ShoppingListItemResponse(
            id=str(item_data["_id"]),
            shopping_list_id=str(item_data["shopping_list_id"]),
            name=item_data["name"],
            quantity=item_data["quantity"],
            price=item_data.get("price"),
            category=item_data.get("category"),
            completed=item_data["completed"],
            product_id=str(item_data["product_id"]) if item_data.get("product_id") else None,
            notes=item_data.get("notes"),
            added_at=item_data["added_at"]
        ))
    
    return items

@router.put("/{shopping_list_id}/items/{item_id}", response_model=ShoppingListItemResponse)
async def update_shopping_list_item(
    shopping_list_id: str,
    item_id: str,
    item_update: ShoppingListItemUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update an item in a shopping list"""
    if not ObjectId.is_valid(shopping_list_id) or not ObjectId.is_valid(item_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid shopping list ID or item ID"
        )
    
    shopping_lists_collection = await get_collection("shopping_lists")
    shopping_list_items_collection = await get_collection("shopping_list_items")
    
    # Check if shopping list exists and belongs to user
    shopping_list = await shopping_lists_collection.find_one({
        "_id": ObjectId(shopping_list_id),
        "user_id": current_user.id
    })
    
    if not shopping_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shopping list not found"
        )
    
    # Check if item exists
    existing_item = await shopping_list_items_collection.find_one({
        "_id": ObjectId(item_id),
        "shopping_list_id": ObjectId(shopping_list_id)
    })
    
    if not existing_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found"
        )
    
    # Prepare update data
    update_data = {k: v for k, v in item_update.dict().items() if v is not None}
    
    # Update item
    await shopping_list_items_collection.update_one(
        {"_id": ObjectId(item_id)},
        {"$set": update_data}
    )
    
    # Get updated item
    updated_item = await shopping_list_items_collection.find_one({"_id": ObjectId(item_id)})
    
    return ShoppingListItemResponse(
        id=str(updated_item["_id"]),
        shopping_list_id=str(updated_item["shopping_list_id"]),
        name=updated_item["name"],
        quantity=updated_item["quantity"],
        price=updated_item.get("price"),
        category=updated_item.get("category"),
        completed=updated_item["completed"],
        product_id=str(updated_item["product_id"]) if updated_item.get("product_id") else None,
        notes=updated_item.get("notes"),
        added_at=updated_item["added_at"]
    )

@router.delete("/{shopping_list_id}/items/{item_id}")
async def remove_item_from_shopping_list(
    shopping_list_id: str,
    item_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Remove an item from a shopping list"""
    if not ObjectId.is_valid(shopping_list_id) or not ObjectId.is_valid(item_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid shopping list ID or item ID"
        )
    
    shopping_lists_collection = await get_collection("shopping_lists")
    shopping_list_items_collection = await get_collection("shopping_list_items")
    
    # Check if shopping list exists and belongs to user
    shopping_list = await shopping_lists_collection.find_one({
        "_id": ObjectId(shopping_list_id),
        "user_id": current_user.id
    })
    
    if not shopping_list:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shopping list not found"
        )
    
    # Check if item exists
    existing_item = await shopping_list_items_collection.find_one({
        "_id": ObjectId(item_id),
        "shopping_list_id": ObjectId(shopping_list_id)
    })
    
    if not existing_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found"
        )
    
    # Delete item
    await shopping_list_items_collection.delete_one({"_id": ObjectId(item_id)})
    
    return {"message": "Item removed from shopping list successfully"}