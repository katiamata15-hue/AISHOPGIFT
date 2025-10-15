const http = require('http');
const url = require('url');
const querystring = require('querystring');

// Mock data for demonstration
const MOCK_PRODUCTS = [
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
    },
    {
        "id": "4",
        "name": "Smart Fitness Watch",
        "description": "Advanced fitness tracking with heart rate monitor and GPS",
        "price": 249.99,
        "rating": 4.6,
        "category": "Fitness",
        "brand": "FitTech",
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
        "tags": ["fitness", "smartwatch", "health", "gps"]
    },
    {
        "id": "5",
        "name": "Artisan Coffee Maker",
        "description": "Premium coffee maker with precision temperature control",
        "price": 399.99,
        "rating": 4.8,
        "category": "Kitchen",
        "brand": "BrewMaster",
        "image": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085",
        "tags": ["coffee", "kitchen", "brewing", "premium"]
    }
];

const MOCK_USERS = {};
const MOCK_RECIPIENTS = {};
const MOCK_GIFT_LISTS = {};

function setCorsHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJsonResponse(res, data, statusCode = 200) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    setCorsHeaders(res);
    res.end(JSON.stringify(data));
}

function handleRequest(req, res) {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const query = parsedUrl.query;
    
    setCorsHeaders(res);
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    if (req.method === 'GET') {
        if (path === '/api/v1/healthz') {
            sendJsonResponse(res, {
                "status": "healthy",
                "database": "mock_connected",
                "timestamp": new Date().toISOString()
            });
        }
        else if (path === '/api/v1/products') {
            let products = [...MOCK_PRODUCTS];
            
            // Apply search filter if provided
            if (query.q) {
                const searchTerm = query.q.toLowerCase();
                products = products.filter(p => 
                    p.name.toLowerCase().includes(searchTerm) || 
                    p.description.toLowerCase().includes(searchTerm) ||
                    p.tags.some(tag => tag.toLowerCase().includes(searchTerm))
                );
            }
            
            // Apply category filter
            if (query.category) {
                products = products.filter(p => p.category === query.category);
            }
            
            // Apply price range filter
            if (query.min_price) {
                products = products.filter(p => p.price >= parseFloat(query.min_price));
            }
            if (query.max_price) {
                products = products.filter(p => p.price <= parseFloat(query.max_price));
            }
            
            sendJsonResponse(res, products);
        }
        else if (path === '/api/v1/products/categories') {
            const categories = [...new Set(MOCK_PRODUCTS.map(p => p.category))];
            sendJsonResponse(res, categories);
        }
        else if (path === '/api/v1/recipients') {
            sendJsonResponse(res, Object.values(MOCK_RECIPIENTS));
        }
        else if (path === '/api/v1/gift-lists') {
            sendJsonResponse(res, Object.values(MOCK_GIFT_LISTS));
        }
        else {
            sendJsonResponse(res, { "error": "Not found" }, 404);
        }
    }
    else if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            let data = {};
            try {
                data = body ? JSON.parse(body) : {};
            } catch (e) {
                sendJsonResponse(res, { "error": "Invalid JSON" }, 400);
                return;
            }
            
            if (path === '/api/v1/auth/signup') {
                const userId = String(Object.keys(MOCK_USERS).length + 1);
                const user = {
                    "id": userId,
                    "email": data.email,
                    "name": data.name,
                    "created_at": new Date().toISOString()
                };
                MOCK_USERS[userId] = user;
                sendJsonResponse(res, user, 201);
            }
            else if (path === '/api/v1/auth/login') {
                sendJsonResponse(res, {
                    "access_token": "mock_jwt_token_12345",
                    "token_type": "bearer"
                });
            }
            else if (path === '/api/v1/recipients') {
                const recipientId = String(Object.keys(MOCK_RECIPIENTS).length + 1);
                const recipient = {
                    "id": recipientId,
                    "name": data.name,
                    "relationship": data.relationship,
                    "interests": data.interests || [],
                    "budget_min": data.budget_min || 0,
                    "budget_max": data.budget_max || 100,
                    "created_at": new Date().toISOString()
                };
                MOCK_RECIPIENTS[recipientId] = recipient;
                sendJsonResponse(res, recipient, 201);
            }
            else if (path === '/api/v1/gift-lists') {
                const listId = String(Object.keys(MOCK_GIFT_LISTS).length + 1);
                const giftList = {
                    "id": listId,
                    "name": data.name,
                    "description": data.description,
                    "target_budget": data.target_budget || 0,
                    "recipients": [],
                    "created_at": new Date().toISOString()
                };
                MOCK_GIFT_LISTS[listId] = giftList;
                sendJsonResponse(res, giftList, 201);
            }
            else {
                sendJsonResponse(res, { "error": "Not found" }, 404);
            }
        });
    }
    else {
        sendJsonResponse(res, { "error": "Method not allowed" }, 405);
    }
}

const port = process.env.PORT || 8000;
const server = http.createServer(handleRequest);

server.listen(port, () => {
    console.log(`🚀 Simple Backend Server running on http://localhost:${port}`);
    console.log(`📖 Health Check: http://localhost:${port}/api/v1/healthz`);
    console.log(`🛍️  Products API: http://localhost:${port}/api/v1/products`);
    console.log(`👥 Recipients API: http://localhost:${port}/api/v1/recipients`);
    console.log(`🎁 Gift Lists API: http://localhost:${port}/api/v1/gift-lists`);
    console.log('This is a simplified demo server showing API structure');
});

process.on('SIGINT', () => {
    console.log('\n🛑 Server stopped');
    server.close();
    process.exit(0);
});