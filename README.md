# Project: Đặt Hàng Tại Quán Cà Phê

Web application đặt hàng cà phê xây dựng theo kiến trúc tiêu chuẩn:
`React SPA` → `Python REST API (Django REST Framework)` → `MySQL Database`.

## Structure

```text
cafe-ai-project-config-v2/
├── .claude/             # Configurations, plans, references & rules
├── frontend/            # React SPA application
├── backend/             # Python REST API (Django REST Framework)
├── database/            # MySQL schema, seeds & migrations
├── docs/                # Setup & developer documentation
├── .env.example         # Environment template
├── .gitignore           # Git ignore settings
├── CLAUDE.md            # Primary AI project guidelines
├── PROJECT-STRUCTURE.md # Project architecture specification
└── README.md            # Project README
```

## Quick Start

### 1. Backend
```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate   # Windows
pip install -r requirements.txt
python manage.py runserver 8000
```

Backend API: `http://localhost:8000/api`  
Health check endpoint: `http://localhost:8000/api/health`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend UI: `http://localhost:5173`

### 3. Database
Import MySQL schema:
```bash
mysql -u root -p < database/schema/schema.sql
mysql -u root -p < database/seeds/001_initial_seeds.sql
```
