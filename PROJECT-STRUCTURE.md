# PROJECT-STRUCTURE.md — Đặt hàng tại quán cà phê

## 1. Project Overview

**Project:** Đặt hàng tại quán cà phê

**Architecture:**

```text
React Frontend
       │
       │ HTTP / HTTPS + JSON
       ▼
Django REST Framework API
       │
       │ SQL / ORM
       ▼
MySQL Database
```

**Main technologies:**

```text
Frontend
→ React

Backend
→ Django + Django REST Framework

Database
→ MySQL

Version Control
→ Git + GitHub
```

**Main roles:**

```text
CUSTOMER
ADMIN
```

The project is a mobile-first coffee ordering web application.

---

# 2. Root Structure

The root project should have the following structure:

```text
project/
│
├── .claude/
│
├── frontend/
│
├── backend/
│
├── database/
│
├── docs/
│
├── .env.example
├── .gitignore
├── CLAUDE.md
├── PROJECT-STRUCTURE.md
└── README.md
```

---

# 3. `.claude/` — AI Project Configuration

The `.claude` directory contains project-specific AI configuration, instructions, plans, references, rules, commands, hooks, and skills.

```text
.claude/
│
├── commands/
├── hooks/
├── plans/
├── references/
├── rules/
└── skills/
```

The `.claude` directory is not application runtime code.

It exists to help AI understand and work consistently with the project.

---

# 4. `.claude/commands/`

```text
.claude/
└── commands/
    └── README.md
```

Purpose:

* Store manually invoked AI commands.
* Commands are activated explicitly by the developer.
* A command should perform a clearly defined workflow.

Commands must not contain application business logic.

Example future commands:

```text
/create-feature
/check-api
/check-database
/test-project
/review-code
```

Do not create commands unless they provide a useful repeatable workflow.

---

# 5. `.claude/hooks/`

```text
.claude/
└── hooks/
    └── README.md
```

Purpose:

* Store automated AI/project workflows.
* Hooks may be triggered by defined project events.
* Hooks should automate repetitive checks or workflows.

Examples:

```text
Before implementation
After implementation
After file modification
Before testing
After testing
```

Hooks must not bypass security or project rules.

---

# 6. `.claude/plans/`

Plans describe **what should be built and how it should be designed before implementation**.

```text
.claude/
└── plans/
    ├── architecture.md
    ├── authentication.md
    ├── database.md
    ├── requirements.md
    └── README.md
```

## `requirements.md`

Contains:

* Business requirements.
* Functional requirements.
* Non-functional requirements.
* Customer requirements.
* Admin requirements.
* Feature scope.
* Out-of-scope features.

This file answers:

```text
WHAT are we building?
```

---

## `architecture.md`

Contains:

* System architecture.
* Frontend architecture.
* Backend architecture.
* Database architecture.
* Communication between layers.
* Technology decisions.
* Major architectural constraints.

This file answers:

```text
HOW is the system organized?
```

---

## `authentication.md`

Contains:

* Registration.
* Login.
* Logout.
* Password handling.
* Session/token strategy.
* Authentication flow.
* Protected resources.

This file answers:

```text
HOW does the system know who the user is?
```

---

## `database.md`

Contains:

* Database design.
* Entities.
* Relationships.
* Primary keys.
* Foreign keys.
* Indexes.
* Constraints.
* Data lifecycle.
* Migration strategy.

This file answers:

```text
HOW should persistent data be designed?
```

The actual SQL implementation belongs in:

```text
database/
```

not inside `.claude/plans/`.

---

# 7. `.claude/references/`

References contain detailed technical and design information used while implementing the application.

```text
.claude/
└── references/
    ├── api-contract.md
    ├── ui-ux.md
    └── README.md
```

---

## `api-contract.md`

Defines the communication contract between React and Python.

Contains:

* Endpoints.
* HTTP methods.
* Request structures.
* Response structures.
* Authentication requirements.
* Authorization requirements.
* Error responses.
* HTTP status codes.

Example:

```text
GET /api/products
GET /api/products/:id
POST /api/orders
GET /api/orders
GET /api/orders/:id
```

The actual backend implementation belongs in:

```text
backend/
```

---

## `ui-ux.md`

Contains:

* Design system.
* Layout rules.
* Colors.
* Typography.
* Components.
* Responsive behavior.
* Customer flow.
* Admin flow.
* Loading states.
* Empty states.
* Error states.

The actual React implementation belongs in:

```text
frontend/
```

---

# 8. `.claude/rules/`

Rules define constraints that should consistently be followed during development.

```text
.claude/
└── rules/
    ├── authorization.md
    ├── database.md
    ├── testing.md
    └── README.md
```

---

## `authorization.md`

Defines:

* CUSTOMER permissions.
* ADMIN permissions.
* Protected resources.
* Ownership rules.
* Role checks.
* Forbidden operations.

Example:

```text
CUSTOMER
    ↓
Can access own orders

CUSTOMER
    ↓
Cannot access admin API

ADMIN
    ↓
Can access authorized admin API
```

---

## `database.md`

Defines rules for:

* SQL.
* ORM.
* Transactions.
* Foreign keys.
* Data integrity.
* Migrations.
* Naming.
* Indexing.
* Sensitive data.
* Destructive operations.

---

## `testing.md`

Defines:

* Unit testing.
* API testing.
* Integration testing.
* Frontend testing.
* Authentication testing.
* Authorization testing.
* Database testing.
* End-to-end testing.

---

# 9. `.claude/skills/`

```text
.claude/
└── skills/
    └── README.md
```

Skills contain reusable AI capabilities or workflows for specific project tasks.

Examples:

```text
Frontend development
Backend development
Database development
UI implementation
API testing
Code review
```

Skills should be reusable and focused.

Do not duplicate the entire project documentation inside every skill.

---

# 10. `frontend/` — React Application

The frontend contains everything related to the user interface and client-side interaction.

Recommended structure:

```text
frontend/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   ├── services/
│   ├── store/
│   ├── types/
│   ├── utils/
│   └── router/
│
├── public/
│
├── package.json
└── ...
```

---

# 11. `frontend/src/assets/`

Contains static frontend assets:

```text
images
icons
fonts
logos
```

Example:

```text
assets/
├── images/
├── icons/
└── fonts/
```

Do not store secrets or backend configuration here.

---

# 12. `frontend/src/components/`

Contains reusable UI components.

Examples:

```text
Navbar
Footer
Button
Input
Modal
ProductCard
ProductGrid
CartItem
OrderCard
Loading
ErrorMessage
```

Components should be reusable where practical.

Avoid putting large business workflows into generic UI components.

---

# 13. `frontend/src/pages/`

Contains application pages/screens.

Customer pages may include:

```text
Home
Menu
ProductDetail
Cart
Checkout
OrderConfirmation
Orders
OrderDetail
Profile
Login
Register
```

Admin pages may include:

```text
AdminDashboard
AdminProducts
AdminCategories
AdminOrders
AdminUsers
```

Exact pages must follow the approved requirements.

---

# 14. `frontend/src/layouts/`

Contains reusable page layouts.

Examples:

```text
CustomerLayout
AdminLayout
AuthLayout
```

Layouts are responsible for common page structure.

---

# 15. `frontend/src/hooks/`

Contains reusable React hooks.

Examples:

```text
useAuth
useCart
useProducts
useOrders
useDebounce
```

Hooks should contain reusable client-side behavior.

---

# 16. `frontend/src/services/`

Contains communication with backend APIs.

Example:

```text
services/
├── api.js
├── authService.js
├── productService.js
├── cartService.js
├── orderService.js
└── adminService.js
```

The frontend communicates with Python through this layer.

The frontend must never connect directly to MySQL.

```text
WRONG:

React → MySQL

CORRECT:

React → Python API → MySQL
```

---

# 17. `frontend/src/store/`

Contains global client-side state when a state-management solution is required.

Possible state:

```text
Authentication
Cart
User
UI state
```

Do not put all application data into global state unnecessarily.

---

# 18. `frontend/src/types/`

Contains frontend type definitions when the chosen React setup uses TypeScript or equivalent type modeling.

Examples:

```text
User
Product
Category
Cart
CartItem
Order
OrderItem
Payment
```

Frontend types must remain consistent with the API contract.

---

# 19. `frontend/src/utils/`

Contains small reusable utility functions.

Examples:

```text
formatCurrency
formatDate
validation helpers
URL helpers
```

Do not place major business logic here.

---

# 20. `frontend/src/router/`

Contains frontend route configuration.

Example:

```text
/
 /menu
 /products/:id
 /cart
 /checkout
 /orders
 /orders/:id
 /login
 /register

/admin
/admin/products
/admin/categories
/admin/orders
/admin/users
```

Frontend route protection improves UX but is not the final authorization mechanism.

Backend authorization remains authoritative.

---

# 21. `backend/` — Python REST API

The backend contains:

* REST API.
* Authentication.
* Authorization.
* Business logic.
* Validation.
* Database access.
* Security.
* Error handling.

Recommended structure:

```text
backend/
│
├── app/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   ├── schemas/
│   ├── repositories/
│   ├── middleware/
│   ├── auth/
│   ├── database/
│   └── config/
│
├── tests/
│
├── requirements.txt
└── ...
```

The exact structure may be adapted to the selected Python framework.

---

# 22. `backend/app/routes/`

Defines API routes/endpoints.

Examples:

```text
auth routes
product routes
category routes
cart routes
order routes
payment routes
admin routes
```

Routes should not contain large amounts of business logic.

They should delegate to appropriate services.

---

# 23. `backend/app/controllers/`

Responsible for handling API requests and responses where this architectural layer is used.

Typical flow:

```text
Request
   ↓
Controller
   ↓
Service
   ↓
Repository
   ↓
Database
```

Controllers should remain relatively thin.

---

# 24. `backend/app/services/`

Contains business logic.

Examples:

```text
AuthService
ProductService
CartService
OrderService
PaymentService
UserService
```

Business rules should primarily live here rather than inside route handlers.

---

# 25. `backend/app/models/`

Contains database models/entities when the selected backend architecture uses ORM models.

Potential models:

```text
User
Category
Product
ProductOption
Cart
CartItem
Order
OrderItem
Payment
```

Models must follow the approved database design.

---

# 26. `backend/app/schemas/`

Contains request/response schemas.

Examples:

```text
UserCreate
UserLogin
ProductResponse
CartItemCreate
OrderCreate
OrderResponse
```

Schemas are responsible for validating and describing data entering or leaving the API.

---

# 27. `backend/app/repositories/`

Contains database access logic when the repository pattern is used.

Examples:

```text
UserRepository
ProductRepository
OrderRepository
CartRepository
```

Repositories should handle data access rather than UI/business concerns.

---

# 28. `backend/app/middleware/`

Contains cross-cutting backend middleware.

Examples:

```text
Authentication middleware
Authorization middleware
Error handling
Request logging
CORS
```

Only add middleware that is required by the architecture.

---

# 29. `backend/app/auth/`

Contains authentication and authorization implementation.

Potential responsibilities:

```text
Password hashing
Token/session handling
Current user
Role checking
Permission checking
```

Authentication secrets must come from environment configuration.

---

# 30. `backend/app/database/`

Contains backend database connection/configuration.

Potential contents:

```text
connection
session
ORM configuration
database initialization
```

The backend connects to MySQL here.

React never connects to this layer directly.

---

# 31. `backend/app/config/`

Contains backend application configuration.

Configuration should support environment variables.

Examples:

```text
Database configuration
Application configuration
Authentication configuration
CORS configuration
```

Never hard-code production secrets.

---

# 32. `backend/tests/`

Contains backend tests.

Recommended organization:

```text
tests/
├── auth/
├── products/
├── cart/
├── orders/
├── admin/
└── ...
```

Tests should verify both successful and invalid scenarios.

---

# 33. `database/` — MySQL

The database directory contains the actual database implementation.

Recommended structure:

```text
database/
│
├── migrations/
├── seeds/
├── schema/
└── README.md
```

---

# 34. `database/migrations/`

Contains database schema changes over time.

Example:

```text
001_create_users.sql
002_create_categories.sql
003_create_products.sql
004_create_orders.sql
005_create_order_items.sql
```

Exact migration strategy depends on the selected backend/database tooling.

Never casually delete historical migrations.

---

# 35. `database/seeds/`

Contains development/test seed data.

Examples:

```text
admin user
customer users
coffee categories
coffee products
test orders
```

Seed data must never contain real user passwords or production secrets.

---

# 36. `database/schema/`

Contains database schema definitions or generated schema documentation.

Possible files:

```text
schema.sql
constraints.sql
indexes.sql
```

The exact organization depends on the selected migration system.

The database schema must remain consistent with:

```text
.claude/plans/database.md
```

and the backend models.

---

# 37. `database/README.md`

Documents:

* How to create the database.
* How to run migrations.
* How to seed data.
* Required environment variables.
* Development database setup.
* Reset procedures.

Destructive operations must be clearly documented.

---

# 38. `docs/`

Contains general project documentation that is useful for developers but is not part of the `.claude` AI configuration.

Examples:

```text
docs/
├── setup.md
├── development.md
├── deployment.md
├── api.md
└── troubleshooting.md
```

Do not duplicate `.claude` documentation unnecessarily.

Use `.claude/` for AI/project instructions.

Use `docs/` for human-facing project documentation.

---

# 39. `.env.example`

Contains placeholder environment variables.

Example:

```text
DATABASE_HOST=
DATABASE_PORT=
DATABASE_NAME=
DATABASE_USER=
DATABASE_PASSWORD=

SECRET_KEY=

API_BASE_URL=
```

Never put real credentials in this file.

Real `.env` files must not be committed.

---

# 40. `.gitignore`

Must ignore files such as:

```text
.env
.env.local
node_modules/
__pycache__/
*.pyc
dist/
build/
.venv/
venv/
IDE temporary files
OS temporary files
```

The exact `.gitignore` depends on the selected tools.

---

# 41. `README.md`

The root README should explain:

```text
Project overview
Features
Technology stack
Project structure
Installation
Development setup
Environment variables
Running frontend
Running backend
Running database
Testing
Deployment
```

The README should be understandable to a developer joining the project.

---

# 42. `CLAUDE.md`

`CLAUDE.md` is the primary AI instruction file.

It defines:

* Project identity.
* Architecture.
* Business rules.
* Security rules.
* Database rules.
* API rules.
* UI/UX rules.
* Testing rules.
* Development workflow.
* Definition of Done.

AI must read and follow `CLAUDE.md` before making significant project changes.

---

# 43. Dependency Direction

The application should follow:

```text
┌─────────────────────┐
│      FRONTEND       │
│       React         │
└──────────┬──────────┘
           │
           │ HTTP / JSON
           ▼
┌─────────────────────┐
│       BACKEND       │
│       Python        │
└──────────┬──────────┘
           │
           │ SQL / ORM
           ▼
┌─────────────────────┐
│      DATABASE       │
│        MySQL        │
└─────────────────────┘
```

Never:

```text
React → MySQL
```

Never expose MySQL credentials to the browser.

---

# 44. Main Data Flow

## Customer browsing products

```text
Customer
   ↓
React
   ↓
GET /api/products
   ↓
Python Backend
   ↓
Product Service
   ↓
Product Repository
   ↓
MySQL
   ↓
Python Backend
   ↓
React
   ↓
Display products
```

---

# 45. Main Order Flow

```text
Customer
   ↓
React
   ↓
Cart
   ↓
Checkout
   ↓
POST /api/orders
   ↓
Python Backend
   ↓
Validate request
   ↓
Verify customer
   ↓
Read products from MySQL
   ↓
Verify prices
   ↓
Calculate total
   ↓
Create order
   ↓
Create order items
   ↓
Create/update payment state
   ↓
Commit transaction
   ↓
Return order
   ↓
React
   ↓
Order confirmation
```

---

# 46. Admin Flow

```text
ADMIN
   ↓
React Admin
   ↓
Python API
   ↓
Authentication
   ↓
Authorization
   ↓
Admin Service
   ↓
Repository
   ↓
MySQL
```

Admin operations must never bypass backend authorization.

---

# 47. Database Core Relationship

The expected high-level relationship is:

```text
users
  │
  ├────────────── orders
  │                   │
  │                   └──── order_items
  │                              │
  │                              └──── products
  │
  └────────────── cart
                       │
                       └──── cart_items
                                  │
                                  └──── products

categories
     │
     └──── products

orders
     │
     └──── payments
```

This is a conceptual relationship only.

The final database structure must be defined in:

```text
.claude/plans/database.md
```

and implemented in:

```text
database/
```

---

# 48. Role-Based Structure

The application contains two main user experiences.

```text
CUSTOMER
│
├── Home
├── Menu
├── Product Detail
├── Cart
├── Checkout
├── Orders
├── Order Detail
└── Profile
```

```text
ADMIN
│
├── Dashboard
├── Products
├── Categories
├── Orders
└── Users
```

The exact pages must follow the approved requirements.

---

# 49. Development Order

Development should generally follow this order:

```text
1. Requirements
       ↓
2. Architecture
       ↓
3. Authentication / Authorization design
       ↓
4. Database design
       ↓
5. Database schema
       ↓
6. Backend foundation
       ↓
7. API contract
       ↓
8. Backend APIs
       ↓
9. Frontend foundation
       ↓
10. Frontend pages/components
       ↓
11. Authentication integration
       ↓
12. Product flow
       ↓
13. Cart flow
       ↓
14. Checkout
       ↓
15. Order flow
       ↓
16. Admin
       ↓
17. Testing
       ↓
18. Deployment
```

This order may change when the approved architecture requires a different sequence.

---

# 50. Change Management

When adding a new feature, identify which layers are affected.

Example:

```text
Feature: Add coffee size

Requirements
      ↓
Database
      ↓
Backend model
      ↓
Backend API
      ↓
API contract
      ↓
Frontend types
      ↓
Frontend UI
      ↓
Tests
```

Do not implement only the visible UI if the feature requires backend/database changes.

---

# 51. Source of Truth

Use the following sources for their respective responsibilities:

```text
CLAUDE.md
→ Global AI/project rules

.claude/plans/
→ Project planning and architecture

.claude/references/
→ API and UI/UX references

.claude/rules/
→ Development constraints

frontend/
→ React implementation

backend/
→ Python implementation

database/
→ MySQL implementation

docs/
→ Human-facing documentation
```

---

# 52. Final Structure

The intended project structure is:

```text
cafe-ai-project-config-v2/
│
├── .claude/
│   ├── commands/
│   │   └── README.md
│   │
│   ├── hooks/
│   │   └── README.md
│   │
│   ├── plans/
│   │   ├── architecture.md
│   │   ├── authentication.md
│   │   ├── database.md
│   │   ├── requirements.md
│   │   └── README.md
│   │
│   ├── references/
│   │   ├── api-contract.md
│   │   ├── ui-ux.md
│   │   └── README.md
│   │
│   ├── rules/
│   │   ├── authorization.md
│   │   ├── database.md
│   │   ├── testing.md
│   │   └── README.md
│   │
│   └── skills/
│       └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   ├── utils/
│   │   └── router/
│   │
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── auth/
│   │   ├── database/
│   │   └── config/
│   │
│   ├── tests/
│   └── requirements.txt
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   ├── schema/
│   └── README.md
│
├── docs/
│
├── .env.example
├── .gitignore
├── CLAUDE.md
├── PROJECT-STRUCTURE.md
└── README.md
```

---

# 53. Important Rules

1. React must never connect directly to MySQL.
2. Python Backend is the API and business-logic layer.
3. MySQL is the persistent-data source of truth.
4. Authentication and authorization are different responsibilities.
5. Backend authorization is authoritative.
6. Customer and Admin permissions must be separated.
7. Browser-provided prices must not be trusted.
8. Historical order prices must be preserved.
9. Secrets must never be committed.
10. Database changes must be documented.
11. API changes must update the API contract.
12. Architecture changes must update architecture documentation.
13. Do not create fake functionality.
14. Do not rewrite unrelated code.
15. Do not introduce unnecessary dependencies.
16. Do not invent business requirements.
17. Do not perform destructive production operations without explicit authorization.
18. Keep documentation and implementation synchronized.

---

# 54. Definition of a Correct Project Structure

The project structure is considered correct when:

```text
AI configuration
        ↓
.claude/

Project rules
        ↓
CLAUDE.md

Project architecture
        ↓
PROJECT-STRUCTURE.md

Frontend
        ↓
React

Backend
        ↓
Python

Database
        ↓
MySQL

Documentation
        ↓
docs/
```

The project must maintain a clear separation between:

```text
Planning
Implementation
Documentation
Configuration
Database
Frontend
Backend
```

The structure may evolve as the project grows, but major architectural changes must be documented before implementation.
