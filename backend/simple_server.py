#!/usr/bin/env python3
"""
Simplified backend server for demonstration purposes
This version runs without complex dependencies to show the API structure
"""

import json
import os
from datetime import datetime
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import threading

# Mock data for demonstration
MOCK_PRODUCTS = [
    {
        "id": "1",
        "name": "Mechanical Gaming Keyboard RGB",
        "description": "Premium mechanical keyboard with customizable RGB lighting",
        "price": 149.99,
        "rating": 4.7,
        "category": "Electronics",
        "brand": "GamePro",
        "image": "https://images.unsplash.com/photo-1541140532154-b024d705b90a",
        "tags": ["gaming", "mechanical", "rgb", "keyboard"]
    },
    {
        "id": "2",
        "name": "Wireless Noise-Canceling Headphones",
        "description": "Premium wireless headphones with active noise cancellation",
        "price": 299.99,
        "rating": 4.8,
        "category": "Electronics",
        "brand": "AudioTech",
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
        "tags": ["headphones", "wireless", "noise-canceling", "audio"]
    },
    {
        "id": "3",
        "name": "Professional Camera Lens 50mm",
        "description": "High-quality 50mm prime lens for professional photography",
        "price": 899.99,
        "rating": 4.9,
        "category": "Photography",
        "brand": "LensMaster",
        "image": "https://images.unsplash.com/photo-1606983340126-99ab4feaa64a",
        "tags": ["camera", "lens", "photography", "professional"]
    }
]

MOCK_USERS = {}
MOCK_RECIPIENTS = {}
MOCK_GIFT_LISTS = {}

class SimpleAPIHandler(BaseHTTPRequestHandler):
    def _set_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    
    def _send_json_response(self, data, status_code=200):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self._set_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())
    
    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()
    
    def do_GET(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        query_params = parse_qs(parsed_path.query)
        
        if path == '/api/v1/healthz':
            self._send_json_response({
                "status": "healthy",
                "database": "mock_connected",
                "timestamp": datetime.utcnow().isoformat()
            })
        
        elif path == '/api/v1/products':
            # Simple product search
            products = MOCK_PRODUCTS.copy()
            
            # Apply search filter if provided
            if 'q' in query_params:
                search_term = query_params['q'][0].lower()
                products = [p for p in products if search_term in p['name'].lower() or search_term in p['description'].lower()]
            
            # Apply category filter
            if 'category' in query_params:
                category = query_params['category'][0]
                products = [p for p in products if p['category'] == category]
            
            self._send_json_response(products)
        
        elif path == '/api/v1/products/categories':
            categories = list(set(p['category'] for p in MOCK_PRODUCTS))
            self._send_json_response(categories)
        
        elif path == '/api/v1/recipients':
            self._send_json_response(list(MOCK_RECIPIENTS.values()))
        
        elif path == '/api/v1/gift-lists':
            self._send_json_response(list(MOCK_GIFT_LISTS.values()))
        
        else:
            self._send_json_response({"error": "Not found"}, 404)
    
    def do_POST(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        # Read request body
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode()) if post_data else {}
        except json.JSONDecodeError:
            self._send_json_response({"error": "Invalid JSON"}, 400)
            return
        
        if path == '/api/v1/auth/signup':
            user_id = str(len(MOCK_USERS) + 1)
            user = {
                "id": user_id,
                "email": data.get("email"),
                "name": data.get("name"),
                "created_at": datetime.utcnow().isoformat()
            }
            MOCK_USERS[user_id] = user
            self._send_json_response(user, 201)
        
        elif path == '/api/v1/auth/login':
            # Mock login - always successful
            self._send_json_response({
                "access_token": "mock_jwt_token_12345",
                "token_type": "bearer"
            })
        
        elif path == '/api/v1/recipients':
            recipient_id = str(len(MOCK_RECIPIENTS) + 1)
            recipient = {
                "id": recipient_id,
                "name": data.get("name"),
                "relationship": data.get("relationship"),
                "interests": data.get("interests", []),
                "budget_min": data.get("budget_min", 0),
                "budget_max": data.get("budget_max", 100),
                "created_at": datetime.utcnow().isoformat()
            }
            MOCK_RECIPIENTS[recipient_id] = recipient
            self._send_json_response(recipient, 201)
        
        elif path == '/api/v1/gift-lists':
            list_id = str(len(MOCK_GIFT_LISTS) + 1)
            gift_list = {
                "id": list_id,
                "name": data.get("name"),
                "description": data.get("description"),
                "target_budget": data.get("target_budget", 0),
                "recipients": [],
                "created_at": datetime.utcnow().isoformat()
            }
            MOCK_GIFT_LISTS[list_id] = gift_list
            self._send_json_response(gift_list, 201)
        
        else:
            self._send_json_response({"error": "Not found"}, 404)
    
    def log_message(self, format, *args):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {format % args}")

def run_server():
    port = int(os.getenv('PORT', 8000))
    server = HTTPServer(('localhost', port), SimpleAPIHandler)
    print(f"Simple Backend Server running on http://localhost:{port}")
    print(f"Health Check: http://localhost:{port}/api/v1/healthz")
    print(f"Products API: http://localhost:{port}/api/v1/products")
    print("This is a simplified demo server showing API structure")
    print("For full functionality, install dependencies and run the complete FastAPI server")
    
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Server stopped")
        server.shutdown()

if __name__ == "__main__":
    run_server()