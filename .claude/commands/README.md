# Commands — Đặt hàng tại quán cà phê

## Purpose

Commands are explicitly invoked workflows.

A command should perform a defined task rather than become a permanent project rule.

## Command Catalog

### `/plan`

Create a feature implementation plan.

Must inspect:

- Requirements.
- Existing React code.
- Existing Python API.
- MySQL schema.
- Relevant rules.
- References.

Output:

```text
.claude/plans/<feature>.md
```

### `/implement`

Implement an approved plan.

Workflow:

```text
Read plan
→ inspect code
→ identify files
→ implement
→ test
→ review
```

Do not expand scope without updating the plan.

### `/review`

Review code without changing it unless the user explicitly asks for fixes.

Review:

- Correctness.
- Security.
- API contract.
- SQL/database safety.
- React state.
- Error handling.
- Maintainability.
- Responsive UX.

### `/test`

Run available:

- Frontend tests.
- Backend tests.
- Build.
- Lint.
- Type checking.
- Relevant integration tests.

### `/db-check`

Review MySQL-related changes:

- Tables.
- Columns.
- Types.
- Primary keys.
- Foreign keys.
- Unique constraints.
- Indexes.
- Transactions.
- Migration.
- Query safety.

### `/api-check`

Review:

- HTTP method.
- URL.
- Request.
- Response.
- Status codes.
- Validation.
- Authentication.
- Authorization.
- Error format.

### `/ui-check`

Review:

- Mobile.
- Tablet.
- Desktop.
- Accessibility basics.
- Loading.
- Empty.
- Error.
- Success.
- Button functionality.
- Cart/checkout usability.

### `/security-check`

Check:

- Secrets.
- SQL injection.
- Authentication.
- Authorization.
- Input validation.
- CORS.
- File upload if present.
- Sensitive data exposure.
- Order ownership.

### `/docs`

Update project documentation after architecture/API/database changes.

## Command Template

```md
# Command: /name

## Purpose

## Preconditions

## Inputs

## Workflow

1.
2.
3.

## Validation

## Output

## Safety
```
