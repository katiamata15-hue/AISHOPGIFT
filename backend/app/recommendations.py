from typing import List, Dict, Optional
import re
from bson import ObjectId

from .database import get_collection
from .models import Product, Recipient

class RecommendationEngine:
    """Simple AI-enhanced recommendation system for products based on recipient data"""
    
    def __init__(self):
        # Interest to category mapping
        self.interest_category_map = {
            "photography": ["Photography", "Electronics"],
            "gaming": ["Electronics"],
            "fitness": ["Fitness", "Health"],
            "cooking": ["Kitchen", "Food & Gifts"],
            "music": ["Electronics"],
            "art": ["Art & Crafts", "Home & Garden"],
            "fashion": ["Fashion", "Beauty"],
            "technology": ["Electronics"],
            "travel": ["Travel", "Electronics"],
            "reading": ["Books", "Home & Garden"],
            "wine": ["Food & Gifts", "Kitchen"],
            "coffee": ["Kitchen", "Food & Gifts"],
            "yoga": ["Fitness", "Health"],
            "skincare": ["Beauty", "Health"],
            "home": ["Home & Garden", "Furniture"],
            "outdoors": ["Sports", "Fitness"],
            "beauty": ["Beauty", "Fashion"]
        }
        
        # Personality to product tag mapping
        self.personality_tag_map = {
            "creative": ["art", "design", "creative", "artistic"],
            "adventurous": ["outdoor", "travel", "adventure", "sports"],
            "practical": ["functional", "utility", "practical", "everyday"],
            "luxurious": ["luxury", "premium", "high-end", "designer"],
            "minimalist": ["simple", "clean", "minimal", "modern"],
            "tech-savvy": ["smart", "digital", "tech", "electronic"],
            "health-conscious": ["organic", "natural", "healthy", "wellness"],
            "professional": ["professional", "business", "office", "work"]
        }
        
        # Style to brand/tag preferences
        self.style_preferences = {
            "modern": ["modern", "contemporary", "sleek", "minimalist"],
            "classic": ["classic", "traditional", "timeless", "elegant"],
            "trendy": ["trendy", "fashionable", "current", "stylish"],
            "casual": ["casual", "comfortable", "relaxed", "everyday"],
            "formal": ["formal", "professional", "sophisticated", "elegant"],
            "bohemian": ["boho", "artistic", "creative", "unique"],
            "vintage": ["vintage", "retro", "classic", "antique"]
        }

    async def get_personalized_products(
        self,
        recipient: Optional[Recipient] = None,
        query: Optional[str] = None,
        category: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        min_rating: Optional[float] = None,
        limit: int = 50
    ) -> List[Dict]:
        """Get products with AI-enhanced recommendations based on recipient data"""
        
        products_collection = await get_collection("products")
        
        # Build base query
        query_filter = {"in_stock": True}
        
        # Apply recipient budget constraints if available
        if recipient:
            if min_price is None:
                min_price = recipient.budget_min
            if max_price is None:
                max_price = recipient.budget_max
        
        # Price range filter
        if min_price is not None or max_price is not None:
            price_filter = {}
            if min_price is not None:
                price_filter["$gte"] = min_price
            if max_price is not None:
                price_filter["$lte"] = max_price
            query_filter["price"] = price_filter
        
        # Category filter
        if category:
            query_filter["category"] = category
        
        # Rating filter
        if min_rating is not None:
            query_filter["rating"] = {"$gte": min_rating}
        
        # Text search with recipient context
        search_terms = []
        if query:
            search_terms.append(query)
        
        # Add recipient-based search terms
        if recipient:
            search_terms.extend(recipient.interests)
            search_terms.extend(recipient.hobbies)
            
            # Add category preferences based on interests
            for interest in recipient.interests:
                if interest.lower() in self.interest_category_map:
                    categories = self.interest_category_map[interest.lower()]
                    if not category:  # Only add if no specific category filter
                        query_filter["$or"] = query_filter.get("$or", [])
                        for cat in categories:
                            query_filter["$or"].append({"category": cat})
        
        # Build text search if we have search terms
        if search_terms:
            search_regex_list = []
            for term in search_terms:
                search_regex = re.compile(term, re.IGNORECASE)
                search_regex_list.extend([
                    {"name": search_regex},
                    {"description": search_regex},
                    {"brand": search_regex},
                    {"tags": {"$in": [search_regex]}}
                ])
            
            if search_regex_list:
                if "$or" in query_filter:
                    # Combine with existing $or conditions
                    query_filter["$and"] = [
                        {"$or": query_filter["$or"]},
                        {"$or": search_regex_list}
                    ]
                    del query_filter["$or"]
                else:
                    query_filter["$or"] = search_regex_list
        
        # Execute query
        products_cursor = products_collection.find(query_filter).limit(limit)
        products = []
        
        async for product_data in products_cursor:
            product_dict = {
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
            }
            
            # Add recommendation score and explanation if recipient provided
            if recipient:
                score, explanation = self._calculate_recommendation_score(product_dict, recipient)
                product_dict["recommendation_score"] = score
                product_dict["recommendation_explanation"] = explanation
            
            products.append(product_dict)
        
        # Sort by recommendation score if recipient provided, otherwise by rating
        if recipient:
            products.sort(key=lambda x: x.get("recommendation_score", 0), reverse=True)
        else:
            products.sort(key=lambda x: (x["rating"], x["review_count"]), reverse=True)
        
        return products

    def _calculate_recommendation_score(self, product: Dict, recipient: Recipient) -> tuple[float, str]:
        """Calculate recommendation score and explanation for a product given a recipient"""
        score = 0.0
        explanations = []
        
        # Base score from product rating
        score += product["rating"] * 0.2
        
        # Interest matching
        product_text = f"{product['name']} {product['description']} {' '.join(product['tags'])}".lower()
        
        interest_matches = 0
        for interest in recipient.interests:
            if interest.lower() in product_text:
                score += 2.0
                interest_matches += 1
                explanations.append(f"matches {interest} interest")
        
        # Hobby matching
        hobby_matches = 0
        for hobby in recipient.hobbies:
            if hobby.lower() in product_text:
                score += 1.5
                hobby_matches += 1
                explanations.append(f"great for {hobby}")
        
        # Personality matching
        personality_matches = 0
        for personality in recipient.personality:
            if personality.lower() in self.personality_tag_map:
                tags = self.personality_tag_map[personality.lower()]
                for tag in tags:
                    if tag in product_text:
                        score += 1.0
                        personality_matches += 1
                        explanations.append(f"suits {personality} personality")
                        break
        
        # Style matching
        style_matches = 0
        for style in recipient.style:
            if style.lower() in self.style_preferences:
                preferences = self.style_preferences[style.lower()]
                for pref in preferences:
                    if pref in product_text:
                        score += 0.8
                        style_matches += 1
                        explanations.append(f"matches {style} style")
                        break
        
        # Category bonus for interest-related categories
        for interest in recipient.interests:
            if interest.lower() in self.interest_category_map:
                categories = self.interest_category_map[interest.lower()]
                if product["category"] in categories:
                    score += 1.5
                    explanations.append(f"perfect category for {interest}")
        
        # Budget appropriateness
        budget_mid = (recipient.budget_min + recipient.budget_max) / 2
        price_diff = abs(product["price"] - budget_mid)
        budget_range = recipient.budget_max - recipient.budget_min
        
        if budget_range > 0:
            budget_score = max(0, 1 - (price_diff / budget_range))
            score += budget_score * 0.5
        
        # Create explanation
        if explanations:
            explanation = f"Perfect for {recipient.name}: " + ", ".join(explanations[:3])
            if len(explanations) > 3:
                explanation += f" and {len(explanations) - 3} more reasons"
        else:
            explanation = f"Good quality option within {recipient.name}'s budget"
        
        return round(score, 2), explanation

    async def get_search_suggestions(self, recipient: Recipient) -> List[str]:
        """Generate search suggestions based on recipient data"""
        suggestions = []
        
        # Add interests as suggestions
        suggestions.extend(recipient.interests[:3])
        
        # Add hobby-related suggestions
        suggestions.extend(recipient.hobbies[:2])
        
        # Add personality-based suggestions
        for personality in recipient.personality[:2]:
            if personality.lower() in self.personality_tag_map:
                suggestions.extend(self.personality_tag_map[personality.lower()][:1])
        
        # Add occasion-specific suggestions
        if recipient.occasion:
            occasion_suggestions = {
                "birthday": ["birthday gift", "celebration", "special"],
                "christmas": ["holiday gift", "festive", "christmas"],
                "anniversary": ["romantic", "special occasion", "memorable"],
                "graduation": ["achievement", "milestone", "success"]
            }
            if recipient.occasion.lower() in occasion_suggestions:
                suggestions.extend(occasion_suggestions[recipient.occasion.lower()][:2])
        
        # Remove duplicates and limit
        unique_suggestions = list(dict.fromkeys(suggestions))
        return unique_suggestions[:8]

# Global recommendation engine instance
recommendation_engine = RecommendationEngine()