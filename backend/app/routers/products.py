+rom fastapi import APIRouter, Query, HTTPException, status, Depends
from typing import List, Optional, Dict, Any
from bson import ObjectId
import re

from ..database import get_collection
from ..models import Product, ProductResponse, User, Recipient
from ..auth import get_current_active_user
from ..recommendations import recommendation_engine

router = APIRouter()

@router.get("/", response_model=List[Dict[str, Any]])
async def search_products(
    q: Optional[str] = Query(None, description="Search query"),
    category: Optional[str] = Query(None, description="Product category"),
    min_price: Optional[float] = Query(None, description="Minimum price"),
    max_price: Optional[float] = Query(None, description="Maximum price"),
    min_rating: Optional[float] = Query(None, description="Minimum rating"),
    sort_by: Optional[str] = Query("relevance", description="Sort by: price_asc, price_desc, rating, relevance"),
    limit: Optional[int] = Query(50, description="Number of results to return"),
    recipient_id: Optional[str] = Query(None, description="Recipient ID for personalized recommendations"),
    current_user: Optional[User] = Depends(get_current_active_user)
):
    """Search products with AI-enhanced recommendations and filters"""
    
    recipient = None
    
    # Get recipient data for personalized recommendations
    if recipient_id and current_user:
        if ObjectId.is_valid(recipient_id):
            recipients_collection = await get_collection("recipients")
            recipient_data = await recipients_collection.find_one({
                "_id": ObjectId(recipient_id),
                "user_id": current_user.id
            })
            if recipient_data:
                recipient = Recipient(**recipient_data)
    
    # Use AI recommendation engine for personalized results
    if recipient:
        products = await recommendation_engine.get_personalized_products(
            recipient=recipient,
            query=q,
            category=category,
            min_price=min_price,
            max_price=max_price,
            min_rating=min_rating,
            limit=limit
        )
        return products
    
    # Fallback to basic search without personalization
    products_collection = await get_collection("products")
    
    # Build query filter
    query_filter = {}
    
    # Text search
    if q:
        # Create text search using regex for name, description, brand, and tags
        search_regex = re.compile(q, re.IGNORECASE)
        query_filter["$or"] = [
            {"name": search_regex},
            {"description": search_regex},
            {"brand": search_regex},
            {"tags": {"$in": [search_regex]}}
        ]
    
    # Category filter
    if category:
        query_filter["category"] = category
    
    # Price range filter
    if min_price is not None or max_price is not None:
        price_filter = {}
        if min_price is not None:
            price_filter["$gte"] = min_price
        if max_price is not None:
            price_filter["$lte"] = max_price
        query_filter["price"] = price_filter
    
    # Rating filter
    if min_rating is not None:
        query_filter["rating"] = {"$gte": min_rating}
    
    # Only show in-stock products
    query_filter["in_stock"] = True
    
    # Build sort criteria
    sort_criteria = []
    if sort_by == "price_asc":
        sort_criteria = [("price", 1)]
    elif sort_by == "price_desc":
        sort_criteria = [("price", -1)]
    elif sort_by == "rating":
        sort_criteria = [("rating", -1), ("review_count", -1)]
    else:  # relevance or default
        sort_criteria = [("rating", -1), ("review_count", -1)]
    
    # Execute query
    products_cursor = products_collection.find(query_filter).sort(sort_criteria).limit(limit)
    products = []
    
    async for product_data in products_cursor:
        products.append({
            "id": str(product_data["_id"]),
            "external_id": product_data["external_id"],
            "name": product_data["name"],
            "description": product_data["description"],
            "price": product_data["price"],
            "original_price": product_data.get("original_price"),
            "rating": product_data["rating"],
            "review_count": product_data["review_count"],
            "category": product_data["category"],
            "brand": product_data["brand"],
            "image": product_data["image"],
            "in_stock": product_data["in_stock"],
            "tags": product_data.get("tags", []),
            "created_at": product_data["created_at"],
            "updated_at": product_data["updated_at"]
        })
    
    return products

@router.get("/suggestions")
async def get_search_suggestions(
    recipient_id: str = Query(..., description="Recipient ID for personalized suggestions"),
    current_user: User = Depends(get_current_active_user)
):
    """Get AI-generated search suggestions based on recipient data"""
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
    
    recipient = Recipient(**recipient_data)
    suggestions = await recommendation_engine.get_search_suggestions(recipient)
    
    return {"suggestions": suggestions}

@router.get("/categories", response_model=List[str])
async def get_categories():
    """Get all available product categories"""
    products_collection = await get_collection("products")
    categories = await products_collection.distinct("category")
    return sorted(categories)

@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str):
    """Get a specific product by ID"""
    if not ObjectId.is_valid(product_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid product ID"
        )
    
    products_collection = await get_collection("products")
    product_data = await products_collection.find_one({"_id": ObjectId(product_id)})
    
    if not product_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    return ProductResponse(
        id=str(product_data["_id"]),
        external_id=product_data["external_id"],
        name=product_data["name"],
        description=product_data["description"],
        price=product_data["price"],
        original_price=product_data.get("original_price"),
        rating=product_data["rating"],
        review_count=product_data["review_count"],
        category=product_data["category"],
        brand=product_data["brand"],
        image=product_data["image"],
        in_stock=product_data["in_stock"],
        tags=product_data.get("tags", []),
        created_at=product_data["created_at"],
        updated_at=product_data["updated_at"]
    )