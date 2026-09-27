# Plans — Đặt hàng tại quán cà phê

## Purpose

Plans are the technical blueprint before implementation.

The plan prevents React, Python and MySQL code from drifting apart.

## Required Plan Sections

### 1. Problem

What problem are we solving?

### 2. Goal

What should the user be able to do?

### 3. User Story

```text
As a customer,
I want to ...
so that ...
```

### 4. Acceptance Criteria

Specific, testable requirements.

### 5. User Flow

```text
UI
 ↓
React state
 ↓
API
 ↓
Python service
 ↓
MySQL
 ↓
API response
 ↓
React UI
```

### 6. Frontend Impact

- Pages.
- Components.
- Hooks.
- Services.
- Types.
- State.

### 7. Backend Impact

- Routes.
- Controllers.
- Services.
- Models.
- Repositories.
- Validation.
- Authentication/authorization.

### 8. Database Impact

- Tables.
- Columns.
- Relationships.
- Indexes.
- Constraints.
- Migration.
- Transactions.

### 9. API Contract

Document exact request/response behavior.

### 10. Error Cases

Include:

- Invalid input.
- Not found.
- Unauthorized.
- Forbidden.
- Conflict.
- Database failure.
- Server error.

### 11. Security

Identify trust boundaries and sensitive operations.

### 12. Testing

Specify frontend/backend/integration tests.

### 13. Rollback

Explain how to revert the change safely.

## Recommended Plans

```text
01-foundation.md
02-mysql-schema.md
03-python-api-foundation.md
04-coffee-menu.md
05-product-detail.md
06-cart.md
07-checkout.md
08-order-tracking.md
09-admin.md
10-authentication.md
11-testing.md
12-deployment.md
```

## Plan Template

```md
# Plan: Feature Name

## Problem

## Goal

## User Story

## Acceptance Criteria

## User Flow

## Frontend Changes

## Backend Changes

## Database Changes

## API Contract

## Security

## Error Cases

## Testing

## Rollback

## Definition of Done
```
