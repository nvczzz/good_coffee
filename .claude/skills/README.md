# Skills — Đặt hàng tại quán cà phê

## Purpose

Skills describe reusable capabilities that AI can apply when a task matches the skill.

## 1. coffee-ui

### Trigger

Use for:

- Home page.
- Coffee menu.
- Product card.
- Product detail.
- Cart.
- Checkout.
- Order tracking.

### Rules

- React.
- Mobile-first.
- Reuse existing components.
- Do not create fake interactions.
- Handle loading/error/empty states.
- Preserve consistent spacing, typography and design tokens.

## 2. react-frontend

### Trigger

Use for React architecture and frontend implementation.

### Responsibilities

- Components.
- Pages.
- Hooks.
- Client state.
- API service layer.
- Forms.
- Routing.
- Error boundaries where appropriate.

Do not put database credentials or direct MySQL access in React.

## 3. python-backend

### Trigger

Use for Python API/backend work.

### Responsibilities

- Routes.
- Controllers.
- Services.
- Validation.
- Authentication.
- Authorization.
- Database access.
- Error handling.

Follow the existing Python framework instead of inventing a new one.

## 4. mysql-database

### Trigger

Use for MySQL schema/query work.

### Workflow

```text
Inspect current schema
→ identify relationship
→ plan migration
→ update schema
→ update backend model/repository
→ test queries
```

Use parameterized queries or the project's safe ORM mechanism.

## 5. order-flow

### Trigger

Use for cart, checkout and order management.

### Required checks

- Product exists.
- Product is available.
- Quantity is valid.
- Price is verified by backend.
- Order items are created consistently.
- Total is calculated safely.
- Duplicate submission is handled.
- Transaction is used where necessary.
- Order status follows allowed transitions.

## 6. api-contract

### Trigger

Use when frontend and backend communicate.

Document:

```text
Endpoint
Method
Auth
Request
Response
Errors
Validation
```

Frontend and backend must agree on the same contract.

## 7. security-review

### Trigger

Use for security-sensitive changes.

Check:

- Authentication.
- Authorization.
- SQL injection.
- XSS.
- CSRF where applicable.
- CORS.
- Secrets.
- Input validation.
- IDOR/order ownership.
- Sensitive data.

## 8. responsive-review

### Trigger

Use when reviewing visual behavior across screen sizes.

Check:

- Mobile.
- Tablet.
- Desktop.
- Touch targets.
- Text overflow.
- Product images.
- Cart.
- Checkout forms.

## 9. testing

### Trigger

Use when adding or reviewing tests.

Prefer testing business behavior rather than implementation details.

## Skill Template

```md
# Skill: name

## Trigger

## Goal

## Inputs

## Rules

## Workflow

## Validation

## Output
```
