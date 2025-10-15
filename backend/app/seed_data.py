import asyncio
from datetime import datetime
from .database import connect_to_mongo, get_collection
from .models import Product

# Sample product data based on the frontend mock data
SAMPLE_PRODUCTS = [
    {
        "external_id": "1",
        "name": "Mechanical Gaming Keyboard RGB",
        "description": "Premium mechanical keyboard with customizable RGB lighting and tactile switches. Perfect for gaming and productivity.",
        "price": 149.99,
        "original_price": 199.99,
        "rating": 4.7,
        "review_count": 2341,
        "category": "Electronics",
        "brand": "GamePro",
        "image": "https://images.unsplash.com/photo-1541140532154-b024d705b90a",
        "in_stock": True,
        "tags": ["gaming", "mechanical", "rgb", "keyboard", "electronics"]
    },
    {
        "external_id": "2",
        "name": "Wireless Noise-Canceling Headphones",
        "description": "Premium wireless headphones with active noise cancellation and 30-hour battery life.",
        "price": 299.99,
        "original_price": 349.99,
        "rating": 4.8,
        "review_count": 1876,
        "category": "Electronics",
        "brand": "AudioTech",
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
        "in_stock": True,
        "tags": ["headphones", "wireless", "noise-canceling", "audio", "electronics"]
    },
    {
        "external_id": "3",
        "name": "Professional Camera Lens 50mm",
        "description": "High-quality 50mm prime lens for professional photography with excellent bokeh.",
        "price": 899.99,
        "rating": 4.9,
        "review_count": 543,
        "category": "Photography",
        "brand": "LensMaster",
        "image": "https://images.unsplash.com/photo-1606983340126-99ab4feaa64a",
        "in_stock": True,
        "tags": ["camera", "lens", "photography", "professional", "50mm"]
    },
    {
        "external_id": "4",
        "name": "Smart Fitness Watch",
        "description": "Advanced fitness tracker with heart rate monitoring, GPS, and 7-day battery life.",
        "price": 249.99,
        "original_price": 299.99,
        "rating": 4.6,
        "review_count": 3421,
        "category": "Fitness",
        "brand": "FitTech",
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
        "in_stock": True,
        "tags": ["fitness", "smartwatch", "health", "gps", "wearable"]
    },
    {
        "external_id": "5",
        "name": "Artisan Coffee Maker",
        "description": "Premium pour-over coffee maker with precision temperature control and timer.",
        "price": 179.99,
        "rating": 4.5,
        "review_count": 892,
        "category": "Kitchen",
        "brand": "BrewMaster",
        "image": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085",
        "in_stock": True,
        "tags": ["coffee", "kitchen", "brewing", "artisan", "pour-over"]
    },
    {
        "external_id": "6",
        "name": "Luxury Skincare Set",
        "description": "Complete skincare routine with premium ingredients including vitamin C serum and retinol cream.",
        "price": 129.99,
        "original_price": 159.99,
        "rating": 4.7,
        "review_count": 1234,
        "category": "Beauty",
        "brand": "GlowLux",
        "image": "https://images.unsplash.com/photo-1556228578-8c89e6adf883",
        "in_stock": True,
        "tags": ["skincare", "beauty", "luxury", "vitamin-c", "anti-aging"]
    },
    {
        "external_id": "7",
        "name": "Ergonomic Office Chair",
        "description": "Premium ergonomic office chair with lumbar support and adjustable height.",
        "price": 399.99,
        "original_price": 499.99,
        "rating": 4.4,
        "review_count": 756,
        "category": "Furniture",
        "brand": "ComfortDesk",
        "image": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7",
        "in_stock": True,
        "tags": ["office", "chair", "ergonomic", "furniture", "comfort"]
    },
    {
        "external_id": "8",
        "name": "Wireless Charging Pad",
        "description": "Fast wireless charging pad compatible with all Qi-enabled devices.",
        "price": 39.99,
        "original_price": 49.99,
        "rating": 4.3,
        "review_count": 2156,
        "category": "Electronics",
        "brand": "ChargeTech",
        "image": "https://images.unsplash.com/photo-1609592806596-4d8b5b3c4b5a",
        "in_stock": True,
        "tags": ["wireless", "charging", "electronics", "qi", "fast-charge"]
    },
    {
        "external_id": "9",
        "name": "Yoga Mat Premium",
        "description": "High-quality yoga mat with excellent grip and cushioning for all yoga practices.",
        "price": 79.99,
        "rating": 4.6,
        "review_count": 1543,
        "category": "Fitness",
        "brand": "ZenFit",
        "image": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b",
        "in_stock": True,
        "tags": ["yoga", "fitness", "mat", "exercise", "wellness"]
    },
    {
        "external_id": "10",
        "name": "Gourmet Chocolate Gift Box",
        "description": "Assorted premium chocolates in an elegant gift box, perfect for special occasions.",
        "price": 59.99,
        "rating": 4.8,
        "review_count": 987,
        "category": "Food & Gifts",
        "brand": "ChocolateLux",
        "image": "https://images.unsplash.com/photo-1549007994-cb92caebd54b",
        "in_stock": True,
        "tags": ["chocolate", "gift", "gourmet", "luxury", "sweets"]
    },
    {
        "external_id": "11",
        "name": "Bluetooth Speaker Portable",
        "description": "Compact waterproof Bluetooth speaker with 360-degree sound and 12-hour battery.",
        "price": 89.99,
        "original_price": 119.99,
        "rating": 4.5,
        "review_count": 1876,
        "category": "Electronics",
        "brand": "SoundWave",
        "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1",
        "in_stock": True,
        "tags": ["bluetooth", "speaker", "portable", "waterproof", "audio"]
    },
    {
        "external_id": "12",
        "name": "Essential Oil Diffuser",
        "description": "Ultrasonic aromatherapy diffuser with LED lights and timer settings.",
        "price": 49.99,
        "rating": 4.4,
        "review_count": 1234,
        "category": "Home & Garden",
        "brand": "AromaZen",
        "image": "https://images.unsplash.com/photo-1544947950-fa07a98d237f",
        "in_stock": True,
        "tags": ["aromatherapy", "diffuser", "essential-oils", "home", "wellness"]
    },
    {
        "external_id": "13",
        "name": "Professional Chef Knife Set",
        "description": "High-carbon steel knife set with ergonomic handles and wooden block.",
        "price": 199.99,
        "original_price": 249.99,
        "rating": 4.7,
        "review_count": 654,
        "category": "Kitchen",
        "brand": "ChefPro",
        "image": "https://images.unsplash.com/photo-1593618998160-e34014e67546",
        "in_stock": True,
        "tags": ["knives", "kitchen", "cooking", "professional", "chef"]
    },
    {
        "external_id": "14",
        "name": "Silk Scarf Designer",
        "description": "Luxurious silk scarf with hand-painted design, perfect for any outfit.",
        "price": 89.99,
        "rating": 4.6,
        "review_count": 432,
        "category": "Fashion",
        "brand": "SilkLux",
        "image": "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b",
        "in_stock": True,
        "tags": ["silk", "scarf", "fashion", "luxury", "designer"]
    },
    {
        "external_id": "15",
        "name": "Smart Home Security Camera",
        "description": "HD security camera with night vision, motion detection, and smartphone app.",
        "price": 129.99,
        "original_price": 159.99,
        "rating": 4.3,
        "review_count": 1876,
        "category": "Electronics",
        "brand": "SecureTech",
        "image": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64",
        "in_stock": True,
        "tags": ["security", "camera", "smart-home", "surveillance", "electronics"]
    }
]

async def seed_products():
    """Seed the database with sample products"""
    await connect_to_mongo()
    products_collection = await get_collection("products")
    
    # Clear existing products
    await products_collection.delete_many({})
    
    # Insert sample products
    products_to_insert = []
    for product_data in SAMPLE_PRODUCTS:
        product = Product(
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
            **product_data
        )
        products_to_insert.append(product.dict(by_alias=True))
    
    result = await products_collection.insert_many(products_to_insert)
    print(f"Inserted {len(result.inserted_ids)} products into the database")
    
    # Create indexes for better search performance
    await products_collection.create_index("external_id", unique=True)
    await products_collection.create_index("category")
    await products_collection.create_index("price")
    await products_collection.create_index("rating")
    await products_collection.create_index("tags")
    
    print("Created database indexes for products")

if __name__ == "__main__":
    asyncio.run(seed_products())