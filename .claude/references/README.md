# References — Đặt hàng tại quán cà phê

## Purpose

References are the project's knowledge library.

AI should consult these documents before making assumptions.

## Recommended Structure

```text
references/
├── product/
│   ├── requirements.md
│   └── business-rules.md
├── design/
│   ├── ui-guidelines.md
│   └── design-tokens.md
├── database/
│   ├── schema.md
│   ├── relationships.md
│   └── indexes.md
├── api/
│   ├── contract.md
│   └── errors.md
└── technical/
    ├── architecture.md
    ├── frontend.md
    ├── backend.md
    └── deployment.md
```

## Product References

Store:

- Target customers.
- Coffee categories.
- Product rules.
- Size/options.
- Pricing rules.
- Order status.
- Cancellation rules.
- Opening hours if applicable.

## Design References

Store:

- Figma decisions.
- Color tokens.
- Typography.
- Spacing.
- Components.
- Responsive breakpoints.
- UX decisions.

## Database References

Store:

- ERD.
- MySQL schema.
- Relationships.
- Index strategy.
- Constraints.
- Migration history.
- Transaction requirements.

## API References

Store:

- Endpoints.
- HTTP methods.
- Request schema.
- Response schema.
- Status codes.
- Error format.
- Authentication requirements.

## Technical References

Store:

- React architecture.
- Python architecture.
- Selected Python framework.
- MySQL connection approach.
- Environment configuration.
- Deployment architecture.

## Security

Never store real:

- Passwords.
- Database credentials.
- JWT secrets.
- Private API keys.
- Production tokens.

Use examples/placeholders instead.

## Reference Lifecycle

Each important reference should be:

```text
Created
→ Reviewed
→ Used
→ Updated when architecture changes
→ Marked deprecated when obsolete
```

Do not allow old documentation to silently contradict current code.
