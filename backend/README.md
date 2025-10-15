# GiftMind AI Backend

FastAPI backend for GiftMind AI - an intelligent gift recommendation platform that helps users find personalized gifts quickly.

## Features

- 🔐 **JWT Authentication** - Secure user registration and login
- 👥 **Recipient Management** - Save and manage gift recipients with detailed profiles
- 🎁 **Gift Lists** - Create and manage gift lists for different occasions
- 🛒 **Shopping Lists** - General shopping list functionality
- 🔍 **Smart Product Search** - AI-enhanced product search with filtering
- 🤖 **AI Recommendations** - Personalized gift suggestions based on recipient data
- 📊 **MongoDB Integration** - Scalable NoSQL database with Motor async driver

## Tech Stack

- **Runtime**: Python 3.12
- **Framework**: FastAPI
- **Database**: MongoDB Atlas with Motor (async)
- **Authentication**: JWT with Argon2 password hashing
- **API Documentation**: Automatic OpenAPI/Swagger docs

## Quick Start

### Prerequisites

- Python 3.12+
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment setup**
   ```bash
   # Copy example environment file
   cp .env.example .env
   
   # Edit .env with your MongoDB connection string and JWT secret
   ```

5. **Configure environment variables**
   
   Edit `.env` file:
   ```env
   APP_ENV=development
   PORT=8000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/giftmind?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-here-generate-a-random-32-char-string
   JWT_EXPIRES_IN=86400
   CORS_ORIGINS=http://localhost:5173,http://localhost:3000
   ```

### Running the Application

#### Development Mode (Recommended)
Seeds database with sample products and starts the server:
```bash
python start.py dev
```

#### Production Mode
Start server only (assumes database is already set up):
```bash
python start.py server
```

#### Database Operations
Seed database with sample products:
```bash
python start.py seed
```

### API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/api/v1/healthz

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user profile

### Recipients
- `GET /api/v1/recipients` - List user's recipients
- `POST /api/v1/recipients` - Create new recipient
- `GET /api/v1/recipients/{id}` - Get recipient details
- `PUT /api/v1/recipients/{id}` - Update recipient
- `DELETE /api/v1/recipients/{id}` - Delete recipient

### Products
- `GET /api/v1/products` - Search products (with AI recommendations)
- `GET /api/v1/products/{id}` - Get product details
- `GET /api/v1/products/categories` - List product categories
- `GET /api/v1/products/suggestions` - Get AI search suggestions

### Gift Lists
- `GET /api/v1/gift-lists` - List user's gift lists
- `POST /api/v1/gift-lists` - Create gift list
- `GET /api/v1/gift-lists/{id}` - Get gift list details
- `PUT /api/v1/gift-lists/{id}` - Update gift list
- `DELETE /api/v1/gift-lists/{id}` - Delete gift list
- `POST /api/v1/gift-lists/{id}/recipients` - Add recipient to list
- `DELETE /api/v1/gift-lists/{list_id}/recipients/{recipient_id}` - Remove recipient
- `POST /api/v1/gift-lists/{id}/gifts` - Add gift to list
- `PUT /api/v1/gift-lists/{list_id}/gifts/{gift_id}` - Update gift
- `DELETE /api/v1/gift-lists/{list_id}/gifts/{gift_id}` - Remove gift

### Shopping Lists
- `GET /api/v1/shopping-lists` - List shopping lists
- `POST /api/v1/shopping-lists` - Create shopping list
- `GET /api/v1/shopping-lists/{id}` - Get shopping list details
- `PUT /api/v1/shopping-lists/{id}` - Update shopping list
- `DELETE /api/v1/shopping-lists/{id}` - Delete shopping list
- `POST /api/v1/shopping-lists/{id}/items` - Add item to list
- `GET /api/v1/shopping-lists/{id}/items` - Get list items
- `PUT /api/v1/shopping-lists/{list_id}/items/{item_id}` - Update item
- `DELETE /api/v1/shopping-lists/{list_id}/items/{item_id}` - Remove item

### Health
- `GET /api/v1/healthz` - Health check with database status

## AI Recommendation System

The backend includes an intelligent recommendation engine that:

- **Personalizes product search** based on recipient interests, hobbies, and personality
- **Filters by budget** automatically using recipient budget constraints
- **Generates explanations** for why products are recommended
- **Provides search suggestions** based on recipient profile data
- **Scores products** using multiple factors including interests, personality, and style matching

### Using AI Recommendations

1. **Create a recipient** with detailed profile information
2. **Search products** with `recipient_id` parameter for personalized results
3. **Get search suggestions** using the `/products/suggestions` endpoint
4. **View recommendation scores** and explanations in product results

## Database Schema

### Collections

- **users** - User accounts with authentication
- **recipients** - Gift recipient profiles with interests and preferences
- **products** - Product catalog with search optimization
- **gift_lists** - User's gift lists for different occasions
- **saved_gifts** - Individual gifts saved to lists with purchase tracking
- **shopping_lists** - General shopping lists
- **shopping_list_items** - Items in shopping lists

## Development

### Project Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── auth.py              # Authentication utilities
│   ├── database.py          # MongoDB connection
│   ├── models.py            # Pydantic models
│   ├── recommendations.py   # AI recommendation engine
│   ├── seed_data.py        # Database seeding
│   └── routers/            # API route handlers
│       ├── auth.py
│       ├── recipients.py
│       ├── products.py
│       ├── gift_lists.py
│       ├── shopping_lists.py
│       └── health.py
├── main.py                 # FastAPI application
├── start.py               # Startup script
├── requirements.txt       # Python dependencies
└── README.md             # This file
```

### Adding New Features

1. **Models**: Add Pydantic models in `app/models.py`
2. **Routes**: Create new router files in `app/routers/`
3. **Database**: Use `get_collection()` for MongoDB operations
4. **Authentication**: Use `get_current_active_user` dependency for protected routes

### Testing

The backend is designed for manual testing through the frontend UI. Key test scenarios:

1. **Authentication Flow**: Register → Login → Access protected endpoints
2. **Recipient Management**: Create → Edit → Delete recipients
3. **Product Search**: Basic search → Filtered search → AI-enhanced search
4. **Gift Lists**: Create lists → Add recipients → Add gifts → Track purchases
5. **Shopping Lists**: Create → Add items → Mark completed

## Deployment

### Environment Variables for Production

```env
APP_ENV=production
PORT=8000
MONGODB_URI=mongodb+srv://prod-user:password@cluster.mongodb.net/giftmind-prod
JWT_SECRET=your-production-jwt-secret-32-chars-minimum
JWT_EXPIRES_IN=86400
CORS_ORIGINS=https://yourdomain.com
```

### Docker Support

While not included in this implementation, the application can be containerized using a standard Python/FastAPI Dockerfile.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly using the frontend
5. Submit a pull request

## License

This project is part of the GiftMind AI application suite.