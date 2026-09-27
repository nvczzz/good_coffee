# Database Configuration & Documentation — MySQL

## Overview
Database name: `cafe_ordering_db`
Server default port: `3306`

## Structure
- `schema/schema.sql`: Complete DDL table schemas, primary keys, foreign keys, constraints, and indexes.
- `migrations/`: SQL migration files for schema evolution.
- `seeds/`: Initial development seed data (categories, initial products).

## Setup Instructions

1. Ensure MySQL server is installed and running on `localhost:3306`.
2. Create database and apply schema:
   ```bash
   mysql -u root -p < database/schema/schema.sql
   ```
3. Apply seed data:
   ```bash
   mysql -u root -p < database/seeds/001_initial_seeds.sql
   ```
4. Update credentials in `.env`:
   ```env
   DATABASE_HOST=localhost
   DATABASE_PORT=3306
   DATABASE_NAME=cafe_ordering_db
   DATABASE_USER=root
   DATABASE_PASSWORD=your_mysql_password
   ```
