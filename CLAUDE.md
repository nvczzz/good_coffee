# CLAUDE.md — Dự án Đặt hàng tại quán cà phê

## 1. Project Identity

* **Project:** Đặt hàng tại quán cà phê
* **Project Type:** Coffee Ordering Web Application
* **Frontend:** React
* **Backend:** Django + Django REST Framework
* **Database:** MySQL
* **Version Control:** Git + GitHub
* **Architecture:** React SPA + Django REST Framework API + MySQL
* **Primary Target:** Mobile-first coffee ordering website
* **User Roles:** CUSTOMER, ADMIN
* **Language:** Vietnamese for UI and business documentation unless the existing project requires otherwise.

The project is a real coffee ordering system. Features must use real frontend-backend-database integration when the feature requires persistent data.

Do not create fake UI behavior or placeholder functionality and consider the feature complete.

---

# 2. Core Architecture

The main architecture is:

```text
Customer / Admin
       │
       ▼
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

The responsibilities are separated:

```text
Frontend
├── UI
├── User interaction
├── Client state
├── Forms
├── API communication
└── UX states

Backend
├── API
├── Authentication
├── Authorization
├── Validation
├── Business logic
├── Services
└── Database access

Database
├── Persistent data
├── Relationships
├── Constraints
├── Transactions
└── Data integrity
```

Recommended logical separation:

```text
Frontend
├── pages
├── components
├── layouts
├── hooks
├── services
├── store
├── types
├── utils
├── router
└── assets

Backend
├── routes / api
├── controllers
├── services
├── repositories
├── models
├── schemas
├── middleware
├── auth
├── database
├── config
└── tests

Database
├── migrations
├── seeds
├── schema.sql
└── README.md
```

The exact Python framework may be Flask, FastAPI, Django, or another approved framework.

Do not silently change the backend framework.

If the framework has not yet been officially selected, keep the architecture framework-agnostic until the decision is made.

---

# 3. Project Documentation Map

The `.claude` directory contains project-specific instructions and documentation.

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

Relevant documents:

```text
Requirements
→ .claude/plans/requirements.md

Architecture
→ .claude/plans/architecture.md

Authentication
→ .claude/plans/authentication.md

Database plan
→ .claude/plans/database.md

API contract
→ .claude/references/api-contract.md

UI/UX
→ .claude/references/ui-ux.md

Authorization
→ .claude/rules/authorization.md

Database rules
→ .claude/rules/database.md

Testing
→ .claude/rules/testing.md
```

AI must read the documents relevant to the current task before implementing that task.

Do not unnecessarily read every document for a small change.

---

# 4. Business Goal

The system allows customers to order coffee online.

Main customer flow:

```text
Home
  ↓
Coffee Menu
  ↓
Product Detail
  ↓
Customize Product
  ↓
Cart
  ↓
Checkout
  ↓
Order Confirmation
  ↓
Order Tracking
```

The system should allow a customer to:

1. View coffee menu.
2. Search coffee.
3. Filter coffee.
4. View product details.
5. Select available size/options.
6. Add products to cart.
7. Update quantity.
8. Remove products from cart.
9. Enter order information.
10. Select an available payment/order method.
11. Submit an order.
12. View order status.
13. View order history.
14. View personal account information.

Do not implement future functionality unless it is included in the current plan or explicitly requested.

---

# 5. User Roles

The system has two primary roles:

```text
CUSTOMER
ADMIN
```

## 5.1 CUSTOMER

Customer can:

* Register.
* Login.
* Logout.
* View coffee menu.
* Search products.
* Filter products.
* View product details.
* Select product options when available.
* Add products to cart.
* Update cart quantity.
* Remove cart items.
* Checkout.
* Create orders.
* View own orders.
* View own order details.
* Track own order status.
* Manage allowed personal information.

Customer cannot:

* Access Admin Dashboard.
* Manage products.
* Manage categories.
* Manage users.
* Change another user's information.
* Change another user's order.
* Change user roles.
* Access administrative API endpoints.

---

# 6.2 ADMIN

Admin can:

* Login.
* Access Admin Dashboard.
* View dashboard information.
* Manage products.
* Create products.
* Update products.
* Activate/deactivate products.
* Manage categories.
* Manage product options when applicable.
* View orders.
* Update order status according to business rules.
* View users.
* Manage allowed user/account states.
* View basic sales information when implemented.

Admin permissions must be enforced by the backend.

Frontend hiding an admin button is not authorization.

---

# 7. Authentication

Authentication is responsible for determining who the current user is.

Supported operations should include:

```text
Register
Login
Logout
Current User
```

Authentication requirements:

* Passwords must never be stored as plaintext.
* Passwords must be securely hashed.
* Authentication secrets must not be hard-coded.
* Authentication state must be handled consistently.
* Protected endpoints must verify authentication on the backend.

During registration:

```text
New user
   ↓
Validate input
   ↓
Create account
   ↓
Default role = CUSTOMER
```

A client must not be allowed to register itself as ADMIN.

Admin accounts must be created or promoted through an authorized administrative process.

Refer to:

```text
.claude/plans/authentication.md
```

for detailed authentication design.

---

# 8. Authorization

Authentication answers:

```text
Who are you?
```

Authorization answers:

```text
What are you allowed to do?
```

Authorization must be enforced on the backend.

Example:

```text
CUSTOMER
    ↓
GET /api/orders
    ↓
Only own orders
```

```text
CUSTOMER
    ↓
GET /api/admin/users
    ↓
403 Forbidden
```

```text
ADMIN
    ↓
GET /api/admin/users
    ↓
Allowed
```

Never rely on:

```text
Hidden button
Disabled button
Frontend route guard only
```

as the only authorization mechanism.

See:

```text
.claude/rules/authorization.md
```

---

# 9. Frontend Rules

React is responsible for:

* Rendering UI.
* User interaction.
* Client-side state.
* Form handling.
* Client-side validation for UX.
* Calling backend APIs.
* Showing loading states.
* Showing error states.
* Showing success states.
* Responsive layout.
* Navigation.

Frontend must not:

* Connect directly to MySQL.
* Store MySQL credentials.
* Store backend secrets.
* Decide whether a user is truly authorized.
* Be treated as the final security layer.
* Trust prices received from the browser.
* Determine the final trusted order total.
* Perform critical business validation only on the client.

Frontend validation improves UX.

Backend validation protects the system.

Both should exist where appropriate.

---

# 10. Backend Rules

Python Backend is responsible for:

* REST API.
* Authentication.
* Authorization.
* Input validation.
* Business logic.
* Product logic.
* Cart logic.
* Order logic.
* Price verification.
* Database access.
* Error handling.
* Security checks.

Important business rules must be enforced by the backend.

Every important API should define:

* HTTP method.
* Endpoint.
* Request format.
* Response format.
* Validation rules.
* Authentication requirement.
* Authorization requirement.
* Error behavior.

Do not invent API endpoints when an existing API contract already defines them.

Before creating a new endpoint, inspect:

```text
.claude/references/api-contract.md
```

---

# 11. Database Rules

MySQL is the source of truth for persistent business data.

Potential core entities include:

```text
users
categories
products
product_options
cart
cart_items
orders
order_items
payments
```

Exact table names must follow the approved database schema.

Do not create database tables based only on assumptions.

Before changing database structure:

1. Check `.claude/plans/database.md`.
2. Check existing schema.
3. Check existing models/repositories.
4. Check API impact.
5. Check frontend impact.
6. Update documentation when required.

---

# 12. Product and Price Rules

Product information is stored in MySQL.

A product may contain:

```text
id
category_id
name
slug
description
price
image
status
created_at
updated_at
```

Exact fields must follow the approved schema.

Important rule:

```text
Frontend
   ↓
Request product/order
   ↓
Backend
   ↓
Read trusted product data
   ↓
MySQL
```

The browser must never be trusted to determine the final price.

Example:

```text
products.price
       ↓
Backend verifies product
       ↓
Backend verifies current price
       ↓
order_items stores price snapshot
       ↓
Backend calculates order total
```

Historical orders must not silently change when the current product price changes.

---

# 13. Cart Rules

Customer cart operations include:

```text
Add item
Update quantity
Remove item
Clear cart
View cart
```

Quantity must be validated by the backend.

Invalid quantities must be rejected.

Examples:

```text
quantity <= 0
quantity is not an integer
product does not exist
product is inactive
```

must be handled appropriately.

The frontend may display calculated totals for UX, but the backend remains the trusted source for order calculation.

---

# 14. Order Rules

An order may contain:

```text
Order
├── Customer
├── Order items
├── Product
├── Quantity
├── Unit price snapshot
├── Subtotal
├── Discount when implemented
├── Total
├── Payment information
├── Status
├── Created time
└── Updated time
```

Order creation should follow:

```text
Customer
   ↓
Cart
   ↓
Checkout
   ↓
Backend validation
   ↓
Get product data from MySQL
   ↓
Verify prices
   ↓
Calculate total
   ↓
Create order
   ↓
Create order items
   ↓
Process payment/order state
   ↓
Commit transaction
```

If a critical database operation fails:

```text
ROLLBACK
```

should be used where the transaction design requires it.

---

# 15. Order Status

Possible order statuses:

```text
PENDING
CONFIRMED
PREPARING
READY
COMPLETED
CANCELLED
```

The actual status list must follow the approved business rules.

Status transitions must be controlled by the backend.

The client must not be able to arbitrarily set:

```text
COMPLETED
```

or another privileged status simply by modifying the request.

---

# 16. Payment Rules

Supported payment methods depend on the approved project requirements.

Possible methods:

```text
CASH
BANK_TRANSFER
ONLINE
```

Possible payment states:

```text
PENDING
PAID
FAILED
REFUNDED
```

Do not claim a payment is successful merely because the frontend says it succeeded.

Payment confirmation must come from the trusted backend/payment flow.

Do not store sensitive payment information unless explicitly required and designed securely.

---

# 17. API Rules

Prefer predictable REST conventions.

Examples:

```text
GET    /api/products
GET    /api/products/:id

GET    /api/categories

GET    /api/cart
POST   /api/cart/items
PATCH  /api/cart/items/:id
DELETE /api/cart/items/:id

POST   /api/orders
GET    /api/orders
GET    /api/orders/:id
```

Admin examples:

```text
GET    /api/admin/products
POST   /api/admin/products
PATCH  /api/admin/products/:id

GET    /api/admin/orders
PATCH  /api/admin/orders/:id/status

GET    /api/admin/users
```

These are examples.

The actual API contract is defined by:

```text
.claude/references/api-contract.md
```

Do not create duplicate endpoints that perform the same responsibility without justification.

---

# 18. API Response Rules

Responses should use a consistent structure.

Example success:

```json
{
  "success": true,
  "data": {}
}
```

Example error:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

Do not expose:

```text
Database credentials
Password
Password hash
JWT secret
Private API key
Stack trace
Internal SQL details
```

in normal API responses.

---

# 19. HTTP Status Codes

Use appropriate HTTP status codes.

```text
200 OK
201 Created
204 No Content

400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity

500 Internal Server Error
```

Do not return `200 OK` for every type of failure.

---

# 20. UI/UX Rules

The website is mobile-first.

Primary customer experience:

```text
Home
  ↓
Menu
  ↓
Product Detail
  ↓
Customize
  ↓
Cart
  ↓
Checkout
  ↓
Order Confirmation
  ↓
Order Tracking
```

The UI must be:

* Clear.
* Consistent.
* Responsive.
* Easy to navigate.
* Easy to order from.
* Appropriate for a coffee ordering website.

Follow:

```text
.claude/references/ui-ux.md
```

for detailed UI/UX requirements.

---

# 21. Real Functionality Rule

Every important interactive element must work.

Do not create fake buttons such as:

```text
<button>Đặt hàng</button>
```

that do nothing.

A button should either:

* Perform the intended action.
* Navigate to the intended page.
* Open the intended UI.
* Submit the intended form.
* Trigger the intended API operation.

If a feature has not been implemented yet, clearly mark it as incomplete during development rather than pretending it works.

---

# 22. UI States

Important UI components should support appropriate states:

```text
Loading
Success
Error
Empty
Disabled
Submitting
Validation error
```

Examples:

```text
Loading products
Empty cart
Empty order history
Failed API request
Invalid login
Order submission
```

Do not leave the user with a blank screen without explanation when an expected operation fails.

---

# 23. Responsive Rules

The application must work on:

```text
Mobile
Tablet
Desktop
```

Mobile is the primary target.

Check important pages on different screen sizes:

```text
Home
Products
Product Detail
Cart
Checkout
Login
Register
Orders
Admin Dashboard
```

Avoid:

* Horizontal overflow.
* Broken cards.
* Cut-off buttons.
* Unusable forms.
* Overlapping navigation.
* Text overflow.
* Checkout layouts that are difficult to use on mobile.

---

# 24. Security Rules

Never commit:

```text
.env
.env.local
passwords
database credentials
JWT secrets
private API keys
access tokens
```

Use:

```text
.env.example
```

with placeholder values.

Example:

```text
DATABASE_HOST=
DATABASE_PORT=
DATABASE_NAME=
DATABASE_USER=
DATABASE_PASSWORD=
SECRET_KEY=
```

Never put real secret values in `.env.example`.

---

# 25. Input Validation

Validate important input on the backend.

Examples:

```text
Email
Password
User ID
Product ID
Category ID
Quantity
Price-related values
Order ID
Status
Search parameters
Pagination parameters
```

Validate:

* Type.
* Format.
* Length.
* Range.
* Allowed values.
* Ownership.
* Business rules.

Never trust data simply because it came from the React application.

---

# 26. SQL Security

Use:

* Parameterized queries.
* ORM safely.
* Query builders safely.

Never construct SQL using unsafe string concatenation with untrusted input.

Bad:

```python
query = "SELECT * FROM users WHERE name = '" + user_input + "'"
```

Use the safe database mechanism provided by the selected framework/ORM.

---

# 27. Authentication and Authorization Security

Protected operations must verify:

```text
Authentication
      ↓
Authorization
      ↓
Ownership
      ↓
Business rules
```

For example:

```text
Customer A
   ↓
Request Order B
   ↓
Backend checks ownership
   ↓
Reject if Order B belongs to Customer B
```

A valid login does not automatically grant access to every resource.

---

# 28. File and Upload Rules

If image/file upload is implemented:

* Validate file type.
* Validate file size.
* Generate safe filenames or identifiers.
* Do not trust the original filename.
* Do not execute uploaded files.
* Store files using the approved storage architecture.
* Store only required metadata in MySQL.

Do not implement file upload unless it is part of the current requirements.

---

# 29. Testing Rules

Every important feature should be tested.

Minimum testing categories:

```text
Happy path
Invalid input
Empty state
Loading state
Server error
Database error
Unauthorized access
Forbidden access
Ownership violation
Responsive layout
```

Authentication should test:

```text
Valid register
Invalid register
Duplicate account
Valid login
Invalid login
Logout
Current user
```

Authorization should test:

```text
CUSTOMER → customer endpoint
CUSTOMER → admin endpoint
ADMIN → admin endpoint
```

Order flow should test:

```text
Empty cart
Invalid quantity
Inactive product
Price verification
Order creation
Multiple items
Order ownership
Status transition
Transaction failure
```

Follow:

```text
.claude/rules/testing.md
```

---

# 30. Git Rules

Use meaningful commit messages.

Examples:

```text
feat: add coffee menu
feat: implement cart
feat: add customer authentication

fix: prevent duplicate order submission
fix: validate product quantity

refactor: split order service

docs: update api contract
docs: update database design

test: add checkout tests
test: add authorization tests
```

Do not commit:

```text
.env
secrets
node_modules
__pycache__
build artifacts
temporary files
IDE-specific files
unnecessary database dumps
```

unless explicitly required.

---

# 31. Dependency Rules

Do not add a dependency simply because it makes a small task easier.

Before adding a dependency:

1. Check whether the project already has a suitable dependency.
2. Check whether the functionality can be implemented simply without a new dependency.
3. Consider maintenance and security.
4. Check compatibility with the existing stack.
5. Document important dependency decisions when appropriate.

Do not replace major libraries or frameworks without approval.

---

# 32. Code Quality Rules

Prefer:

```text
Simple
Readable
Maintainable
Testable
Consistent
```

Avoid:

```text
Unnecessary abstraction
Duplicate logic
Huge components
Huge functions
Hard-coded secrets
Magic values
Dead code
Unused imports
Temporary hacks
```

Do not over-engineer simple features.

Implement the smallest correct solution.

---

# 33. Existing Code Rule

Before changing existing code:

1. Locate the relevant file.
2. Read the surrounding implementation.
3. Understand existing conventions.
4. Check dependencies.
5. Check related API/database behavior.
6. Make the smallest appropriate change.

Do not rewrite unrelated files.

Do not delete existing functionality without a reason.

Do not replace working architecture just because another approach is personally preferred.

---

# 34. Documentation Change Rules

AI must not silently modify important project documentation.

If implementation requires changing:

```text
Architecture
Database schema
API contract
Authentication
Authorization
Project structure
Business rules
```

the relevant documentation must also be updated.

Examples:

```text
Database change
→ update plans/database.md

API change
→ update references/api-contract.md

UI/UX change
→ update references/ui-ux.md when appropriate

Authorization change
→ update rules/authorization.md

Architecture change
→ update plans/architecture.md
```

Implementation and documentation must remain consistent.

---

# 35. Database Change Rules

Never casually:

```text
DROP TABLE
DELETE production data
RESET database
CHANGE primary key
REMOVE foreign key
```

Before destructive database operations:

1. Explain the impact.
2. Check dependencies.
3. Check migration requirements.
4. Verify whether the environment is development or production.
5. Require explicit authorization for destructive production operations.

Database schema changes should be handled through migrations where the project architecture supports migrations.

---

# 36. Environment Rules

The project may have different environments:

```text
Development
Testing
Production
```

Never assume development credentials are production credentials.

Never copy production secrets into source code.

Environment-specific configuration should be handled through environment variables or the approved configuration system.

---

# 37. Error Handling

Errors must be handled intentionally.

Frontend should:

* Show a useful user-facing message.
* Avoid exposing internal implementation details.
* Allow retry where appropriate.
* Preserve useful form state when possible.

Backend should:

* Return appropriate status codes.
* Log useful diagnostic information.
* Avoid leaking secrets.
* Avoid exposing stack traces to normal clients.

---

# 38. Logging Rules

Logs must help diagnose problems without exposing secrets.

Never log:

```text
Passwords
Access tokens
Private keys
Database passwords
Authentication secrets
```

Logs should contain useful contextual information such as:

```text
Request
Endpoint
Relevant resource ID
Error category
Timestamp
```

while respecting security and privacy requirements.

---

# 39. Performance Rules

Do not optimize prematurely.

First ensure:

```text
Correctness
Security
Maintainability
```

Then optimize where there is evidence of a performance problem.

For large lists, consider:

```text
Pagination
Filtering
Searching
Indexes
Efficient queries
Lazy loading
Caching
```

Do not load unnecessary database records into the frontend.

---

# 40. Accessibility Rules

Important UI components should support:

* Keyboard navigation.
* Clear labels.
* Appropriate focus states.
* Accessible buttons.
* Accessible form inputs.
* Alternative text for meaningful images.
* Sufficient contrast.
* Clear error messages.

Do not rely only on color to communicate important information.

---

# 41. AI Development Workflow

Before implementing a task:

```text
Read CLAUDE.md
       ↓
Understand user request
       ↓
Identify affected area
       ↓
Read relevant rules
       ↓
Read relevant plan
       ↓
Read relevant references
       ↓
Inspect existing code
       ↓
Check dependencies
       ↓
Implement smallest correct change
       ↓
Run tests/checks
       ↓
Review implementation
       ↓
Update documentation if required
```

For a database task:

```text
requirements
     ↓
database plan
     ↓
existing schema
     ↓
models/repositories
     ↓
API impact
     ↓
implementation
     ↓
tests
```

For an API task:

```text
requirements
     ↓
architecture
     ↓
api-contract
     ↓
backend
     ↓
database
     ↓
frontend
     ↓
tests
```

For a UI task:

```text
requirements
     ↓
ui-ux
     ↓
existing components
     ↓
API/data requirements
     ↓
implementation
     ↓
responsive testing
```

---

# 42. AI Must Ask Before High-Impact Changes

AI should request clarification or approval when a task would significantly change:

* Technology stack.
* Architecture.
* Database structure.
* Authentication mechanism.
* Authorization model.
* Payment architecture.
* Production infrastructure.
* Destructive database operations.
* Large dependency changes.

Do not silently make high-impact decisions.

---

# 43. Do Not Invent Requirements

If a requirement is unclear:

Do not automatically invent business rules.

Use existing sources in this priority:

```text
Explicit user requirement
        ↓
Approved plan
        ↓
Project rules
        ↓
Existing implementation
        ↓
Existing API contract
        ↓
Reasonable default
```

If ambiguity materially affects architecture, security, database, payment, or business behavior, ask for clarification before implementing.

---

# 44. Source of Truth Priority

When documents disagree, use this priority:

```text
1. Explicit current user requirement
2. Approved architecture/plan
3. Security rules
4. Database schema
5. API contract
6. Existing implementation
7. UI/UX reference
8. General convention
```

However, if changing one source would make other project documents inconsistent, update all affected documentation.

Never silently create contradictory implementations.

---

# 45. Definition of Done

A task is complete only when applicable requirements are satisfied.

Checklist:

* [ ] Requirement is implemented.
* [ ] React UI works.
* [ ] Python API works.
* [ ] MySQL interaction works.
* [ ] Main buttons/actions work.
* [ ] Validation exists.
* [ ] Loading state exists.
* [ ] Error state exists.
* [ ] Empty state exists where applicable.
* [ ] Authentication is checked where applicable.
* [ ] Authorization is checked where applicable.
* [ ] Ownership is checked where applicable.
* [ ] Security impact is checked.
* [ ] Tests pass.
* [ ] Build passes when applicable.
* [ ] Lint/type checks pass when available.
* [ ] Responsive behavior is checked.
* [ ] API contract is updated if changed.
* [ ] Database documentation is updated if changed.
* [ ] Architecture documentation is updated if changed.

Do not mark an incomplete feature as completed.

---

# 46. Priority

When requirements conflict, prioritize:

```text
Security
   >
Data correctness
   >
User safety
   >
Business rules
   >
Explicit project requirements
   >
Project rules
   >
Approved architecture
   >
Maintainability
   >
Performance
   >
Visual polish
```

Never sacrifice security or data integrity merely for visual polish or implementation convenience.

---

# 47. Final Principle

The goal is not to generate the largest amount of code.

The goal is to build a:

```text
Correct
Secure
Maintainable
Testable
Responsive
Real-world
Coffee Ordering System
```

AI must understand the existing project before changing it.

AI must follow the project documentation.

AI must not invent architecture unnecessarily.

AI must not trust the browser with security-critical decisions.

AI must not create fake functionality.

AI must keep implementation and documentation synchronized.

When in doubt, inspect the project first and make the smallest correct change.
