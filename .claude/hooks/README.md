# Hooks — Đặt hàng tại quán cà phê

## Purpose

Hooks represent automatic workflows triggered by defined events.

They are not a replacement for business logic.

## 1. Before Implementation

```text
Task
 ↓
Read CLAUDE.md
 ↓
Read rules
 ↓
Read plan
 ↓
Read relevant references
```

## 2. After Frontend Change

```text
React change
 ↓
Format
 ↓
Lint
 ↓
Type check
 ↓
Frontend tests
 ↓
Build
```

## 3. After Backend Change

```text
Python change
 ↓
Format/lint
 ↓
Type/static checks if configured
 ↓
Unit tests
 ↓
API tests
```

## 4. After Database Change

```text
Schema/migration change
 ↓
Validate migration
 ↓
Check foreign keys/indexes
 ↓
Run database tests
 ↓
Check backend queries
```

## 5. Before Commit

```text
git diff
 ↓
secret check
 ↓
test
 ↓
build
 ↓
review changed files
```

## 6. Documentation Sync

When changing:

- API.
- Database schema.
- Folder structure.
- Architecture.
- Authentication.
- Deployment.

check documentation automatically or as part of the task workflow.

## Forbidden Automatic Actions

Hooks must not automatically:

- Drop production database.
- Delete production orders.
- Delete users.
- Push production without authorization.
- Commit secrets.
- Modify authentication policy.
- Rewrite migrations destructively.

## Hook Template

```md
# Hook: name

## Trigger

## Purpose

## Preconditions

## Steps

## Failure Handling

## Safety
```
