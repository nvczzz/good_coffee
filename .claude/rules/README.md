# Rules — Đặt hàng tại quán cà phê

## Rule 01 — Technology Stack

The official stack is:

```text
Frontend: React
Backend: Python
Database: MySQL
Version control: Git + GitHub
```

Do not replace the stack without explicit approval.

## Rule 02 — Architecture

```text
React
  ↓ HTTP/HTTPS
Python REST API
  ↓
MySQL
```

React must never connect directly to MySQL.

## Rule 03 — Frontend

React handles:

- UI.
- User interaction.
- Client state.
- Forms.
- API calls.
- Client-side UX validation.

Frontend validation does not replace backend validation.

## Rule 04 — Backend

Python handles:

- Business logic.
- API.
- Authentication.
- Authorization.
- Validation.
- Price verification.
- Database access.
- Transactions.
- Error handling.

## Rule 05 — Database

MySQL is the persistent source of truth.

Database design must use appropriate:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Not-null constraints.
- Indexes.
- Data types.

Do not create duplicate data structures without a reason.

## Rule 06 — SQL Security

Never build SQL by concatenating untrusted input.

Bad:

```python
query = "SELECT * FROM products WHERE id = " + user_id
```

Use parameterized queries or the project's ORM.

## Rule 07 — Order Integrity

The backend must verify product information before creating an order.

Never trust:

```text
client price
client subtotal
client total
client discount
```

The backend must calculate or verify authoritative values.

Order items should preserve the relevant price snapshot for historical correctness.

## Rule 08 — Transactions

Operations that must succeed or fail together should use a database transaction.

For example:

```text
Create order
+
Create order items
+
Update related state if required
```

Do not leave half-created orders.

## Rule 09 — Order Status

Status transitions must be controlled.

Example:

```text
PENDING
  ↓
CONFIRMED
  ↓
PREPARING
  ↓
READY
  ↓
COMPLETED
```

Possible cancellation/error states must follow the actual business rules.

Do not allow arbitrary status changes from the browser.

## Rule 10 — API

API contracts must be explicit.

For each endpoint document:

```text
Method
Path
Authentication
Request
Response
Status codes
Errors
```

Frontend and backend changes must keep the contract synchronized.

## Rule 11 — Authentication

If authentication exists:

- Passwords must never be stored in plaintext.
- Authentication must be handled on the backend.
- Protected resources require server-side authorization.
- Users may only access resources they are authorized to access.

## Rule 12 — Secrets

Never commit:

```text
.env
.env.local
production credentials
database passwords
JWT secrets
private API keys
```

Commit only safe examples such as:

```text
.env.example
```

## Rule 13 — CORS

CORS must be configured intentionally.

Do not use unrestricted origins in production without a documented reason.

## Rule 14 — Input Validation

Validate:

- String length.
- Numeric range.
- IDs.
- Quantity.
- Enum/status values.
- Required fields.
- Email/phone formats when applicable.

Never rely only on React validation.

## Rule 15 — UI/UX

The application must be mobile-first.

Every important interaction must have:

- Loading state.
- Error state.
- Empty state.
- Success state.

Buttons must perform real actions.

## Rule 16 — Accessibility

At minimum:

- Form fields have labels.
- Buttons have understandable text.
- Images have appropriate alt text.
- Keyboard interaction is considered.
- Color is not the only way to communicate status.
- Touch targets are practical on mobile.

## Rule 17 — Code Quality

Prefer:

```text
Simple
Readable
Testable
Maintainable
```

Avoid:

- Giant components.
- Giant functions.
- Unnecessary abstraction.
- Duplicate business logic.
- Dead code.
- Empty error handlers.

## Rule 18 — Git

Use meaningful commit messages:

```text
feat:
fix:
refactor:
docs:
test:
chore:
```

Do not commit secrets or temporary local files.

## Rule 19 — Documentation

Update documentation when changing:

- Architecture.
- API.
- MySQL schema.
- Authentication.
- Folder structure.
- Deployment.

## Rule 20 — AI Behavior

AI must not:

- Invent requirements.
- Invent schema.
- Invent endpoints.
- Invent credentials.
- Delete unrelated code.
- Rewrite the entire project for a small task.
- Add dependencies without justification.
- Change technology stack silently.

When information is missing:

```text
Existing code
→ References
→ Plans
→ Rules
→ Ask user if still ambiguous
```

## Rule 21 — Definition of Done

A feature is done only when:

```text
[ ] Requirement implemented
[ ] React UI works
[ ] Python API works
[ ] MySQL works
[ ] Validation works
[ ] Error handling works
[ ] Loading/empty/success states work
[ ] Security reviewed
[ ] Tests/build pass where configured
[ ] Documentation updated where necessary
```
