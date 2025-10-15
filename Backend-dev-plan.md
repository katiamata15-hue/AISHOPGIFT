# Backend Development Plan - GiftMind AI

## 1) Executive Summary

Building a FastAPI backend for GiftMind AI - an intelligent gift recommendation platform that helps users find personalized gifts quickly. The system manages gift recipients, product searches, gift lists, and shopping workflows.

**Constraints honored:**
- FastAPI (Python 3.12) with async operations
- MongoDB Atlas with Motor and Pydantic v2 models
- No Docker
- Frontend-driven manual testing through UI flows
- Single branch `main` workflow
- API base path `/api/v1/*`
- Minimal design without pagination by default

The backend will support 4 main sprints covering environment setup, basic auth, core gift management features, and AI-powered product recommendations.

## 2) In-scope & Success Criteria

**In-scope:**
- User authentication (signup, login, logout)
- Gift recipient management (CRUD operations)
- Product catalog and search functionality
- Gift list management with recipients and gifts
- Shopping list functionality
- Basic AI-powered gift recommendations
- Product filtering and sorting
- Gift purchase tracking

**Success criteria:**
- Full coverage of frontend features through backend APIs
- Each sprint passes manual tests via the UI
- Successful push to `main` after each sprint completion
- All frontend components can fetch real data from backend
- Product search returns relevant results within budget constraints
- Gift lists properly track recipients, gifts, and budget status

## 3) API Design

**Conventions:**
- Base path: `/api/v1`
- Consistent JSON error envelope: `{"error": "message", "detail": "optional_detail"}`
- No pagination by default (frontend doesn't implement it)
- Filtering/sorting only where visible in frontend

**Endpoints:**

**Authentication:**
- `POST /api/v1/auth/signup` - User registration with email/password
- `POST /api/v1/auth/login` - User login, returns JWT token
- `POST /api/v1/auth/logout` - User logout (token invalidation)
- `GET /api/v1/auth/me` - Get current user profile

**Recipients:**
- `GET /api/v1/recipients` - List user's saved recipients
- `POST /api/v1/recipients` - Create new recipient
- `GET /api/v1/recipients/{id}` - Get recipient by ID
- `PUT /api/v1/recipients/{id}` - Update recipient
- `DELETE /api/v1/recipients/{id}` - Delete recipient

**Products:**
- `GET /api/v1/products` - Search products with filters (category, price range, rating, sort)
- `GET /api/v1/products/{id}` - Get product details
- `GET /api/v1/products/categories` - List available categories

**Gift Lists:**
- `GET /api/v1/gift-lists` - List user's gift lists
- `POST /api/v1/gift-lists` - Create new gift list
- `GET /api/v1/gift-lists/{id}` - Get gift list with recipients and gifts
- `PUT /api/v1/gift-lists/{id}` - Update gift list
- `DELETE /api/v1/gift-lists/{id}` - Delete gift list
- `POST /api/v1/gift-lists/{id}/recipients` - Add recipient to list
- `DELETE /api/v1/gift-lists/{list_id}/recipients/{recipient_id}` - Remove recipient
- `POST /api/v1/gift-lists/{id}/gifts` - Add gift to list
- `PUT /api/v1/gift-lists/{list_id}/gifts/{gift_id}` - Update gift (mark purchased, change priority)
- `DELETE /api/v1/gift-lists/{list_id}/gifts/{gift_id}` - Remove gift

**Shopping Lists:**
- `GET /api/v1/shopping-lists` - List user's shopping lists
- `POST /api/v1/shopping-lists` - Create shopping list
- `GET /api/v1/shopping-lists/{id}` - Get shopping list with items
- `PUT /api/v1/shopping-lists/{id}` - Update shopping list
- `DELETE /api/v1/shopping-lists/{id}` - Delete shopping list
- `POST /api/v1/shopping-lists/{id}/items` - Add item to shopping list
- `PUT /api/v1/shopping-lists/{list_id}/items/{item_id}` - Update item (mark completed)
- `DELETE /api/v1/shopping-lists/{list_id}/items/{item_id}` - Remove item

**Health:**
- `GET /api/v1/healthz` - Health check with DB connectivity status

## 4) Data Model (MongoDB Atlas)

**Collections:**

**users:**
- `_id: ObjectId` - MongoDB document ID
- `email: str` - User email (unique, required)
- `password_hash: str` - Hashed password (required)
- `name: str` - User display name (required)
- `created_at: datetime` - Account creation timestamp
- `updated_at: datetime` - Last update timestamp

Example document:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "password_hash": "$argon2id$v=19$m=65536,t=3,p=4$...",
  "name": "John Doe",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

**recipients:**
- `_id: ObjectId` - MongoDB document ID
- `user_id: ObjectId` - Reference to user (required)
- `name: str` - Recipient name (required)
- `relationship: str` - Relationship to user (required)
- `age: int` - Recipient age (optional)
- `gender: str` - Gender preference (optional)
- `interests: List[str]` - List of interests (default: [])
- `hobbies: List[str]` - List of hobbies (default: [])
- `personality: List[str]` - Personality traits (default: [])
- `style: List[str]` - Style preferences (default: [])
- `budget_min: float` - Minimum budget (required)
- `budget_max: float` - Maximum budget (required)
- `occasion: str` - Gift occasion (optional)
- `notes: str` - Additional notes (optional)
- `profile_picture: str` - Avatar URL (optional)
- `profile_picture_source: str` - Avatar source type (optional)
- `created_at: datetime` - Creation timestamp
- `updated_at: datetime` - Last update timestamp

Example document:
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "user_id": "507f1f77bcf86cd799439011",
  "name": "Sarah Johnson",
  "relationship": "sister",
  "age": 28,
  "gender": "female",
  "interests": ["photography", "travel", "wine"],
  "hobbies": ["yoga", "cooking"],
  "personality": ["creative", "adventurous"],
  "style": ["modern", "minimalist"],
  "budget_min": 50.0,
  "budget_max": 200.0,
  "occasion": "birthday",
  "notes": "Loves sustainable products",
  "profile_picture": "css-avatar:Sarah|creative|photography",
  "profile_picture_source": "ai-generated",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

**products:**
- `_id: ObjectId` - MongoDB document ID
- `external_id: str` - External product ID (unique, required)
- `name: str` - Product name (required)
- `description: str` - Product description (required)
- `price: float` - Current price (required)
- `original_price: float` - Original price (optional)
- `rating: float` - Average rating (default: 0.0)
- `review_count: int` - Number of reviews (default: 0)
- `category: str` - Product category (required)
- `brand: str` - Product brand (required)
- `image: str` - Product image URL (required)
- `in_stock: bool` - Stock availability (default: true)
- `tags: List[str]` - Search tags (default: [])
- `created_at: datetime` - Creation timestamp
- `updated_at: datetime` - Last update timestamp

Example document:
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "external_id": "1",
  "name": "Mechanical Gaming Keyboard RGB",
  "description": "Premium mechanical keyboard with customizable RGB lighting",
  "price": 149.99,
  "original_price": 199.99,
  "rating": 4.7,
  "review_count": 2341,
  "category": "Electronics",
  "brand": "GamePro",
  "image": "https://images.unsplash.com/photo-1541140532154-b024d705b90a",
  "in_stock": true,
  "tags": ["gaming", "mechanical", "rgb", "keyboard"],
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

**gift_lists:**
- `_id: ObjectId` - MongoDB document ID
- `user_id: ObjectId` - Reference to user (required)
- `name: str` - List name (required)
- `description: str` - List description (optional)
- `occasion: str` - List occasion (optional)
- `target_budget: float` - Target budget (required)
- `recipients: List[ObjectId]` - References to recipients
- `created_at: datetime` - Creation timestamp
- `updated_at: datetime` - Last update timestamp

Example document:
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "user_id": "507f1f77bcf86cd799439011",
  "name": "Christmas 2024",
  "description": "Holiday gifts for family",
  "occasion": "Christmas",
  "target_budget": 500.0,
  "recipients": ["507f1f77bcf86cd799439012"],
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

**saved_gifts:**
- `_id: ObjectId` - MongoDB document ID
- `gift_list_id: ObjectId` - Reference to gift list (required)
- `product_id: ObjectId` - Reference to product (required)
- `recipient_id: ObjectId` - Reference to recipient (required)
- `notes: str` - Gift notes (optional)
- `priority: str` - Priority level (low/medium/high, default: medium)
- `purchased: bool` - Purchase status (default: false)
- `added_at: datetime` - Addition timestamp

Example document:
```json
{
  "_id": "507f1f77bcf86cd799439015",
  "gift_list_id": "507f1f77bcf86cd799439014",
  "product_id": "507f1f77bcf86cd799439013",
  "recipient_id": "507f1f77bcf86cd799439012",
  "notes": "Perfect for her home office setup",
  "priority": "high",
  "purchased": false,
  "added_at": "2024-01-15T10:30:00Z"
}
```

**shopping_lists:**
- `_id: ObjectId` - MongoDB document ID
- `user_id: ObjectId` - Reference to user (required)
- `name: str` - List name (required)
- `description: str` - List description (optional)
- `color: str` - List color theme (optional)
- `created_at: datetime` - Creation timestamp
- `updated_at: datetime` - Last update timestamp

**shopping_list_items:**
- `_id: ObjectId` - MongoDB document ID
- `shopping_list_id: ObjectId` - Reference to shopping list (required)
- `name: str` - Item name (required)
- `quantity: int` - Item quantity (default: 1)
- `price: float` - Item price (optional)
- `category: str` - Item category (optional)
- `completed: bool` - Completion status (default: false)
- `product_id: ObjectId` - Reference to product if from search (optional)
- `notes: str` - Item notes (optional)
- `added_at: datetime` - Addition timestamp

## 5) Frontend Audit & Feature Map

**Routes/Components Analysis:**

**Index Page (`/`):**
- Route: `/`
- Component: [`GiftProductSearch`](frontend/src/components/GiftProductSearch.tsx:1)
- Purpose: Main product search and gift recommendation interface
- Data needed: Products, recipients, gift context
- Backend capability: [`GET /api/v1/products`](Backend-dev-plan.md:45), [`GET /api/v1/recipients`](Backend-dev-plan.md:50)
- Auth requirement: Optional (better experience when logged in)

**Shopping Lists Page (`/lists`):**
- Route: `/lists`
- Component: [`GiftListDashboard`](frontend/src/components/GiftListDashboard.tsx:1), [`GiftListManager`](frontend/src/components/GiftListManager.tsx:1)
- Purpose: Manage gift lists, recipients, and gifts
- Data needed: Gift lists, recipients, saved gifts, products
- Backend capability: [`GET /api/v1/gift-lists`](Backend-dev-plan.md:55), [`POST /api/v1/gift-lists/{id}/gifts`](Backend-dev-plan.md:62)
- Auth requirement: Required

**Product Search:**
- Component: [`ProductSearch`](frontend/src/components/ProductSearch.tsx:1)
- Purpose: General product browsing and search
- Data needed: Products with filtering and sorting
- Backend capability: [`GET /api/v1/products`](Backend-dev-plan.md:45) with query parameters
- Auth requirement: None

**Gift Recipient Management:**
- Component: [`GiftRecipientForm`](frontend/src/components/GiftRecipientForm.tsx:1), [`SavedRecipients`](frontend/src/components/SavedRecipients.tsx:1)
- Purpose: Create and manage gift recipients
- Data needed: Recipient CRUD operations
- Backend capability: [`POST /api/v1/recipients`](Backend-dev-plan.md:51), [`GET /api/v1/recipients`](Backend-dev-plan.md:50)
- Auth requirement: Required

**Shopping List Management:**
- Component: [`ShoppingListManager`](frontend/src/components/ShoppingListManager.tsx:1)
- Purpose: Manage shopping lists and items
- Data needed: Shopping lists and items CRUD
- Backend capability: [`GET /api/v1/shopping-lists`](Backend-dev-plan.md:67), [`POST /api/v1/shopping-lists/{id}/items`](Backend-dev-plan.md:72)
- Auth requirement: Required

## 6) Configuration & ENV Vars (core only)

- `APP_ENV` - Environment name (development, production)
- `PORT` - HTTP port (default: 8000)
- `MONGODB_URI` - MongoDB Atlas connection string
- `JWT_SECRET` - JWT token signing secret (generate random 32+ chars)
- `JWT_EXPIRES_IN` - Access token lifetime in seconds (default: 86400)
- `CORS_ORIGINS` - Allowed CORS origins (frontend URL, comma-separated)

## 7) Testing Strategy (Manual via Frontend)

**Policy:** Validate all functionality through the frontend UI by navigating screens, submitting forms, and observing results. Optionally use browser DevTools Network tab to verify API calls.

**Per-sprint Manual Test Checklist (Frontend):** Each sprint includes specific UI steps and expected outcomes to verify backend functionality.

**User Test Prompt:** Copy-pasteable instructions for human testers to validate features through the UI.

**Post-sprint:** If manual tests pass, commit changes and push to GitHub `main`. If tests fail, fix issues and retest before pushing.

## 8) Dynamic Sprint Plan & Backlog

### S0 - Environment Setup & Frontend Connection

**Objectives:**
- Create FastAPI skeleton with `/api/v1` base path and health endpoint
- Set up MongoDB Atlas connection with Motor
- Implement CORS for frontend origin
- Initialize Git repository and GitHub setup
- Wire frontend to backend (replace dummy data calls)

**User Stories:**
- As a developer, I want a working FastAPI server so I can start building features
- As a frontend, I want to connect to a real backend so I can fetch live data
- As a system, I want health monitoring so I can verify DB connectivity

**Tasks:**
- Set up Python 3.12 virtual environment
- Install FastAPI, Motor, Pydantic v2, python-jose, passlib, argon2
- Create basic FastAPI app structure with `/api/v1` router
- Implement [`GET /api/v1/healthz`](Backend-dev-plan.md:76) with MongoDB ping
- Configure CORS middleware for frontend origin
- Set up MongoDB Atlas connection with Motor
- Create basic Pydantic models for health check response
- Initialize Git repository with `.gitignore`
- Create GitHub repository and set `main` as default branch
- Update frontend API base URL configuration
- Replace at least one dummy data call with real API call

**Definition of Done:**
- FastAPI server runs on port 8000
- [`/api/v1/healthz`](Backend-dev-plan.md:76) returns JSON with DB connectivity status
- Frontend can successfully call backend health endpoint
- CORS allows frontend origin
- Git repository exists on GitHub with `main` branch
- At least one frontend component fetches real data from backend

**Manual Test Checklist (Frontend):**
- Set `MONGODB_URI` environment variable
- Start FastAPI server: `uvicorn main:app --reload --port 8000`
- Start frontend development server
- Open browser to frontend URL
- Open DevTools Network tab
- Navigate to any page that should trigger API calls
- Verify health check API call succeeds (200 status)
- Confirm CORS headers present in response
- Check that no CORS errors appear in browser console

**User Test Prompt:**
```
1. Open the application in your browser
2. Open browser DevTools (F12) and go to Network tab
3. Refresh the page or navigate between sections
4. Look for API calls to localhost:8000/api/v1/
5. Verify calls return successful responses (green status codes)
6. Confirm no red error messages appear in the console
```

**Post-sprint:**
- Commit all changes: `git add . && git commit -m "S0: Environment setup and frontend connection"`
- Push to main: `git push origin main`

### S1 - Basic Auth (signup, login, logout)

**Objectives:**
- Implement user registration with email/password
- Implement JWT-based login/logout system
- Create user authentication middleware
- Protect at least one API endpoint and frontend page
- Set up password hashing with Argon2

**User Stories:**
- As a user, I want to create an account so I can save my recipients and lists
- As a user, I want to log in so I can access my personal data
- As a user, I want to log out so I can secure my account
- As a system, I want to protect user data behind authentication

**Tasks:**
- Create `users` MongoDB collection and Pydantic model
- Implement password hashing with Argon2
- Create JWT token generation and validation utilities
- Implement [`POST /api/v1/auth/signup`](Backend-dev-plan.md:40) endpoint
- Implement [`POST /api/v1/auth/login`](Backend-dev-plan.md:41) endpoint
- Implement [`POST /api/v1/auth/logout`](Backend-dev-plan.md:42) endpoint (token blacklist or client-side removal)
- Implement [`GET /api/v1/auth/me`](Backend-dev-plan.md:43) endpoint
- Create authentication middleware for protected routes
- Protect at least one existing endpoint (e.g., recipients)
- Update frontend to handle authentication state
- Add login/signup forms to frontend
- Implement token storage and automatic inclusion in API calls

**Definition of Done:**
- Users can register with email/password through frontend
- Users can log in and receive JWT token
- Users can log out and token is invalidated/removed
- Protected endpoints require valid JWT token
- Frontend shows different UI for authenticated vs unauthenticated users
- At least one page requires login to access

**Manual Test Checklist (Frontend):**
- Open application in browser
- Click "Sign Up" or register button
- Fill out registration form with email/password
- Verify successful registration and automatic login
- Navigate to a protected page (should work)
- Click "Log Out" button
- Try to access the same protected page (should redirect to login)
- Log back in with same credentials
- Verify access to protected content is restored

**User Test Prompt:**
```
1. Go to the application homepage
2. Look for "Sign Up" or "Register" button and click it
3. Enter a test email (like test@example.com) and password
4. Submit the form - you should be logged in automatically
5. Look for user indicators (name, profile, logout button)
6. Try to access gift lists or recipients (should work)
7. Click "Log Out" button
8. Try to access the same protected areas (should be blocked)
9. Log back in with the same email/password
10. Confirm you can access your data again
```

**Post-sprint:**
- Commit changes: `git add . && git commit -m "S1: Basic authentication system"`
- Push to main: `git push origin main`

### S2 - Recipients & Product Management

**Objectives:**
- Implement full CRUD operations for gift recipients
- Set up product catalog with search and filtering
- Enable product search with budget-aware filtering
- Support recipient-based product recommendations

**User Stories:**
- As a user, I want to save gift recipients so I can reuse their information
- As a user, I want to search for products so I can find gift ideas
- As a user, I want to filter products by price so I stay within budget
- As a user, I want personalized product suggestions based on recipient interests

**Tasks:**
- Create `recipients` collection and Pydantic models
- Implement all recipient CRUD endpoints ([`GET`](Backend-dev-plan.md:50), [`POST`](Backend-dev-plan.md:51), [`PUT`](Backend-dev-plan.md:52), [`DELETE`](Backend-dev-plan.md:53))
- Create `products` collection and populate with mock data
- Implement [`GET /api/v1/products`](Backend-dev-plan.md:45) with search and filtering
- Implement [`GET /api/v1/products/{id}`](Backend-dev-plan.md:46) for product details
- Implement [`GET /api/v1/products/categories`](Backend-dev-plan.md:47) for category list
- Add product search logic (name, description, tags, brand)
- Add filtering by category, price range, rating
- Add sorting by price, rating, relevance
- Update frontend to use real recipient and product APIs
- Implement recipient-aware product filtering (budget constraints)

**Definition of Done:**
- Users can create, view, edit, and delete recipients through frontend
- Product search returns relevant results with filtering
- Products can be filtered by price range matching recipient budgets
- Product categories are dynamically loaded from backend
- Frontend recipient forms save to and load from backend
- Product search respects recipient budget constraints when recipient is selected

**Manual Test Checklist (Frontend):**
- Log in to the application
- Navigate to recipient management section
- Create a new recipient with interests and budget range
- Edit the recipient's information and save changes
- Delete a test recipient (confirm it's removed)
- Go to product search page
- Search for products using different keywords
- Apply category and price filters
- Sort products by different criteria
- Select a recipient and verify products are filtered by their budget
- Verify product details can be viewed

**User Test Prompt:**
```
1. Log in to your account
2. Find the "Recipients" or "Add Recipient" section
3. Create a new recipient (e.g., "Sister Sarah", interests: photography, budget: $50-200)
4. Save the recipient and verify it appears in your saved recipients
5. Go to the product search area
6. Search for "camera" or "photography" - you should see relevant products
7. Select your recipient from the list
8. Notice that products are now filtered to your recipient's $50-200 budget
9. Try different search terms related to your recipient's interests
10. Use the category and price filters to narrow results further
```

**Post-sprint:**
- Commit changes: `git add . && git commit -m "S2: Recipients and product management"`
- Push to main: `git push origin main`

### S3 - Gift Lists & Shopping Lists

**Objectives:**
- Implement complete gift list management system
- Enable adding recipients and gifts to lists
- Track gift purchase status and budget calculations
- Implement shopping list functionality for general items

**User Stories:**
- As a user, I want to create gift lists for different occasions
- As a user, I want to add recipients to my gift lists
- As a user, I want to add products as gifts for specific recipients
- As a user, I want to track which gifts I've purchased
- As a user, I want to see budget status and alerts
- As a user, I want to create shopping lists for general items

**Tasks:**
- Create `gift_lists` and `saved_gifts` collections with models
- Implement all gift list CRUD endpoints ([`GET`](Backend-dev-plan.md:55), [`POST`](Backend-dev-plan.md:56), [`PUT`](Backend-dev-plan.md:58), [`DELETE`](Backend-dev-plan.md:59))
- Implement recipient management in lists ([`POST`](Backend-dev-plan.md:60), [`DELETE`](Backend-dev-plan.md:61))
- Implement gift management in lists ([`POST`](Backend-dev-plan.md:62), [`PUT`](Backend-dev-plan.md:63), [`DELETE`](Backend-dev-plan.md:64))
- Add budget calculation logic (total spent vs target budget)
- Add gift list metrics (recipients without gifts, completion status)
- Create `shopping_lists` and `shopping_list_items` collections
- Implement shopping list CRUD endpoints ([`GET`](Backend-dev-plan.md:67), [`POST`](Backend-dev-plan.md:68), [`PUT`](Backend-dev-plan.md:70), [`DELETE`](Backend-dev-plan.md:71))
- Implement shopping list item management ([`POST`](Backend-dev-plan.md:72), [`PUT`](Backend-dev-plan.md:73), [`DELETE`](Backend-dev-plan.md:74))
- Update frontend to use real gift list and shopping list APIs
- Implement gift purchase tracking and budget alerts

**Definition of Done:**
- Users can create and manage gift lists through frontend
- Recipients can be added to and removed from gift lists
- Products can be added as gifts for specific recipients
- Gift purchase status can be toggled and affects budget calculations
- Budget alerts show when over budget or missing gifts
- Shopping lists can be created and managed independently
- Shopping list items can be marked as completed
- All list operations persist to backend and reload correctly

**Manual Test Checklist (Frontend):**
- Log in and navigate to gift lists section
- Create a new gift list (e.g., "Christmas 2024", budget: $500)
- Add a saved recipient to the gift list
- Search for products and add some as gifts for the recipient
- Mark one gift as "purchased" and verify budget updates
- Check that budget alerts appear when over budget
- Create a shopping list for general items
- Add items to the shopping list and mark some as completed
- Verify all changes persist when refreshing the page
- Test deleting gifts, recipients, and entire lists

**User Test Prompt:**
```
1. Log in and go to the "Lists" or "Gift Lists" section
2. Create a new gift list (name: "Holiday Gifts", budget: $300)
3. Add one of your saved recipients to this list
4. Go to product search and find 2-3 products for your recipient
5. Add these products as gifts to your list
6. Return to your gift list and verify the gifts appear
7. Mark one gift as "purchased" - notice the budget tracking updates
8. Add more gifts until you exceed your $300 budget - look for budget warnings
9. Create a separate shopping list for general items (groceries, etc.)
10. Add a few items and mark some as completed
11. Refresh the page and confirm all your data is saved
```

**Post-sprint:**
- Commit changes: `git add . && git commit -m "S3: Gift lists and shopping lists management"`
- Push to main: `git push origin main`

### S4 - AI-Enhanced Product Recommendations

**Objectives:**
- Implement intelligent product recommendations based on recipient data
- Add recipient-context aware product sorting
- Enhance search with interest-based matching
- Implement basic recommendation scoring algorithm

**User Stories:**
- As a user, I want product suggestions that match my recipient's interests
- As a user, I want products sorted by relevance to my recipient
- As a user, I want the system to understand my recipient's personality and style
- As a user, I want better search results when I have a recipient selected

**Tasks:**
- Implement recipient-aware product recommendation algorithm
- Add interest/hobby/personality matching to product search
- Create relevance scoring based on recipient characteristics
- Enhance product search with recipient context weighting
- Add "suggested for recipient" indicators in product results
- Implement smart search suggestions based on recipient data
- Add recipient-specific product filtering beyond just budget
- Create recommendation explanation text ("Great for photography enthusiasts")
- Update frontend to display recommendation scores and explanations
- Add recipient context to product search UI

**Definition of Done:**
- Product search results are intelligently sorted when recipient is selected
- Products show relevance indicators for selected recipient
- Search suggestions are generated from recipient interests
- Product recommendations include brief explanations
- Frontend displays enhanced product recommendations
- Recipient context improves search result quality

**Manual Test Checklist (Frontend):**
- Log in and create/select a recipient with specific interests (e.g., photography, cooking)
- Go to product search with the recipient selected
- Verify products are sorted by relevance to recipient interests
- Check that search suggestions appear based on recipient data
- Search for general terms and see recipient-relevant results prioritized
- Look for recommendation explanations on product cards
- Compare search results with and without recipient selected
- Verify budget filtering still works with enhanced recommendations

**User Test Prompt:**
```
1. Log in and create a detailed recipient profile with specific interests and hobbies
2. Select this recipient in the product search interface
3. Notice how the search suggestions change to match their interests
4. Search for broad terms like "gift" or "hobby" 
5. Observe that results are now tailored to your recipient
6. Look for explanations like "Perfect for photography enthusiasts"
7. Try the same search without a recipient selected - notice the difference
8. Use the suggested search chips that appear based on recipient interests
9. Verify that products still respect the recipient's budget range
10. Add some recommended products to a gift list for this recipient
```

**Post-sprint:**
- Commit changes: `git add . && git commit -m "S4: AI-enhanced product recommendations"`
- Push to main: `git push origin main`

## Workflow Completion

After generating and saving this Backend-dev-plan.md file, switch to orchestrator mode to execute the development plan using the `switch_mode` tool with:
- mode_slug: "orchestrator"  
- reason: "Backend development plan is ready for execution"