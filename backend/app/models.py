from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

class PriorityLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

# Base Models
class BaseDocument(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

# User Models
class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None

class User(BaseDocument, UserBase):
    password_hash: str

class UserResponse(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime

# Recipient Models
class RecipientBase(BaseModel):
    name: str
    relationship: str
    age: Optional[int] = None
    gender: Optional[str] = None
    interests: List[str] = Field(default_factory=list)
    hobbies: List[str] = Field(default_factory=list)
    personality: List[str] = Field(default_factory=list)
    style: List[str] = Field(default_factory=list)
    budget_min: float
    budget_max: float
    occasion: Optional[str] = None
    notes: Optional[str] = None
    profile_picture: Optional[str] = None
    profile_picture_source: Optional[str] = None

class RecipientCreate(RecipientBase):
    pass

class RecipientUpdate(BaseModel):
    name: Optional[str] = None
    relationship: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    interests: Optional[List[str]] = None
    hobbies: Optional[List[str]] = None
    personality: Optional[List[str]] = None
    style: Optional[List[str]] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    occasion: Optional[str] = None
    notes: Optional[str] = None
    profile_picture: Optional[str] = None
    profile_picture_source: Optional[str] = None

class Recipient(BaseDocument, RecipientBase):
    user_id: PyObjectId

class RecipientResponse(RecipientBase):
    id: str
    created_at: datetime
    updated_at: datetime

# Product Models
class ProductBase(BaseModel):
    external_id: str
    name: str
    description: str
    price: float
    original_price: Optional[float] = None
    rating: float = 0.0
    review_count: int = 0
    category: str
    brand: str
    image: str
    in_stock: bool = True
    tags: List[str] = Field(default_factory=list)

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    rating: Optional[float] = None
    review_count: Optional[int] = None
    category: Optional[str] = None
    brand: Optional[str] = None
    image: Optional[str] = None
    in_stock: Optional[bool] = None
    tags: Optional[List[str]] = None

class Product(BaseDocument, ProductBase):
    pass

class ProductResponse(ProductBase):
    id: str
    created_at: datetime
    updated_at: datetime

# Gift List Models
class GiftListBase(BaseModel):
    name: str
    description: Optional[str] = None
    occasion: Optional[str] = None
    target_budget: float
    recipients: List[PyObjectId] = Field(default_factory=list)

class GiftListCreate(GiftListBase):
    pass

class GiftListUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    occasion: Optional[str] = None
    target_budget: Optional[float] = None
    recipients: Optional[List[PyObjectId]] = None

class GiftList(BaseDocument, GiftListBase):
    user_id: PyObjectId

class GiftListResponse(GiftListBase):
    id: str
    created_at: datetime
    updated_at: datetime
    recipients: List[str]

# Saved Gift Models
class SavedGiftBase(BaseModel):
    gift_list_id: PyObjectId
    product_id: PyObjectId
    recipient_id: PyObjectId
    notes: Optional[str] = None
    priority: PriorityLevel = PriorityLevel.MEDIUM
    purchased: bool = False

class SavedGiftCreate(SavedGiftBase):
    pass

class SavedGiftUpdate(BaseModel):
    notes: Optional[str] = None
    priority: Optional[PriorityLevel] = None
    purchased: Optional[bool] = None

class SavedGift(BaseDocument, SavedGiftBase):
    added_at: datetime = Field(default_factory=datetime.utcnow)

class SavedGiftResponse(SavedGiftBase):
    id: str
    added_at: datetime
    gift_list_id: str
    product_id: str
    recipient_id: str

# Shopping List Models
class ShoppingListBase(BaseModel):
    name: str
    description: Optional[str] = None
    color: Optional[str] = None

class ShoppingListCreate(ShoppingListBase):
    pass

class ShoppingListUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None

class ShoppingList(BaseDocument, ShoppingListBase):
    user_id: PyObjectId

class ShoppingListResponse(ShoppingListBase):
    id: str
    created_at: datetime
    updated_at: datetime

# Shopping List Item Models
class ShoppingListItemBase(BaseModel):
    shopping_list_id: PyObjectId
    name: str
    quantity: int = 1
    price: Optional[float] = None
    category: Optional[str] = None
    completed: bool = False
    product_id: Optional[PyObjectId] = None
    notes: Optional[str] = None

class ShoppingListItemCreate(ShoppingListItemBase):
    pass

class ShoppingListItemUpdate(BaseModel):
    name: Optional[str] = None
    quantity: Optional[int] = None
    price: Optional[float] = None
    category: Optional[str] = None
    completed: Optional[bool] = None
    product_id: Optional[PyObjectId] = None
    notes: Optional[str] = None

class ShoppingListItem(BaseDocument, ShoppingListItemBase):
    added_at: datetime = Field(default_factory=datetime.utcnow)

class ShoppingListItemResponse(ShoppingListItemBase):
    id: str
    added_at: datetime
    shopping_list_id: str
    product_id: Optional[str] = None

# Authentication Models
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# Health Check Model
class HealthResponse(BaseModel):
    status: str
    database: str
    timestamp: datetime