# ☕ Đặt Hàng Tại Quán Cà Phê — Coffee Ordering System

Hệ thống đặt hàng cà phê trực tuyến hoàn chỉnh với **React SPA**, **Django REST Framework** và **MySQL**. Cho phép khách hàng duyệt menu, đặt hàng, thanh toán và theo dõi đơn hàng. Admin quản lý sản phẩm, danh mục và đơn hàng.

---

## 📋 Mục Lục

- [Project Overview](#project-overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running Development](#running-development)
- [Tài Khoản Test](#tài-khoản-test)
- [Testing](#testing)
- [Production](#production)
- [Troubleshooting](#troubleshooting)
- [Git Workflow](#git-workflow)
- [Documentation](#documentation)

---

## 🎯 Project Overview

**Đặt hàng tại quán cà phê** là ứng dụng web đặt hàng cà phê dành cho quán. Hệ thống gồm:

- **Customer Website** — Khách hàng xem menu, thêm vào giỏ, thanh toán và theo dõi đơn hàng.
- **Admin Dashboard** — Admin quản lý sản phẩm, danh mục và cập nhật trạng thái đơn hàng.
- **REST API** — Django REST Framework phục vụ mọi thao tác dữ liệu.
- **MySQL Database** — Lưu trữ dữ liệu bền vững.

---

## ✨ Features

### 👤 Customer

| Feature | Description |
|---|---|
| Authentication | Đăng ký, đăng nhập, đăng xuất bằng JWT |
| Menu | Duyệt menu, lọc theo danh mục, tìm kiếm, phân trang |
| Product Detail | Xem chi tiết sản phẩm |
| Cart | Thêm/sửa/xóa sản phẩm, cập nhật số lượng |
| Checkout | Điền thông tin giao hàng, tạo đơn hàng |
| Payment | COD, chuyển khoản ngân hàng, thanh toán online (giả lập) |
| Order History | Xem danh sách đơn hàng đã đặt |
| Order Tracking | Theo dõi trạng thái đơn hàng real-time |

### 🛡️ Admin

| Feature | Description |
|---|---|
| Dashboard | Thống kê tổng doanh thu, số đơn hàng theo trạng thái |
| Category Management | Thêm, sửa, xóa/ẩn danh mục |
| Product Management | Thêm, sửa, ẩn sản phẩm |
| Order Management | Xem, tìm kiếm, lọc, cập nhật trạng thái đơn hàng |

---

## 🏗️ Architecture

```text
Browser
  │
  ▼  HTTP/HTTPS + JSON
React SPA (Vite / Nginx Static) ← Port 80/443 (production) / 3000 (dev)
  │
  ▼  REST API calls
Django REST Framework API       ← Port 8000 (Gunicorn / Runserver)
  │
  ▼  Django ORM (SQL)
MySQL 8.0                       ← Port 3306
```

**Responsibilities:**

```text
React
├── UI rendering
├── Client-side state management
├── Form handling & client validation
├── API communication (via services/)
└── Route protection (UX only)

Django
├── REST API endpoints
├── Authentication (JWT via simplejwt)
├── Authorization (role-based permissions)
├── Input validation (serializers)
├── Business logic (controllers)
├── Price verification & order calculation
└── Database access (Django ORM)

MySQL
├── Persistent business data
├── Foreign key relationships
├── Data integrity constraints
└── Transaction support
```

---

## 🛠️ Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | ^19.2.8 | UI framework |
| Vite | ^8.3.0 | Build tool & dev server |
| React Router DOM | ^7.18.4 | Client-side routing |
| Lucide React | ^1.48.0 | Icon library |
| oxlint | ^1.81.0 | Linter |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Django | >=6.0.0 | Web framework |
| Django REST Framework | >=3.15.0 | REST API |
| djangorestframework-simplejwt | >=5.3.0 | JWT authentication |
| django-cors-headers | >=4.3.0 | CORS handling |
| drf-spectacular | >=0.27.0 | OpenAPI/Swagger docs |
| PyMySQL | >=1.1.0 | MySQL connector |
| Gunicorn | >=21.2.0 | WSGI production server |
| Whitenoise | >=6.6.0 | Static file serving |

### Database & Web Server
| Technology | Version | Purpose |
|---|---|---|
| MySQL | 8.0 | Primary database |
| Nginx | Latest | Web Server & Reverse proxy |

---

## 📁 Project Structure

```text
cafe-ai-project-config-v2/
│
├── .claude/                    # AI project configuration
├── .env.example                # Environment variable template
├── CLAUDE.md                   # AI coding guidelines
├── PROJECT-STRUCTURE.md        # Detailed project structure
├── README.md                   # This file
├── CHANGELOG.md                # Version history
│
├── docs/                       # Developer documentation
│
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── layouts/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── router/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── backend/                    # Django REST Framework API
│   ├── app/
│   │   ├── auth/               # Permission classes
│   │   ├── config/             # Django settings & URLs
│   │   ├── controllers/        # API view functions
│   │   ├── migrations/         # Django migrations
│   │   ├── models/             # Django ORM models
│   │   ├── routes/             # URL patterns
│   │   └── schemas/            # DRF serializers
│   ├── tests/                  # Backend test suite
│   ├── manage.py
│   └── requirements.txt
│
└── database/                   # MySQL schema & seed data
    ├── schema/schema.sql
    └── seeds/seed_data.sql
```

---

## 📦 Requirements

- **Python** >= 3.10
- **Node.js** >= 18.x
- **MySQL** >= 8.0 (hoặc SQLite fallback cho dev)
- **Git**

---

## 🚀 Installation

### 1. Clone & Configure

```bash
git clone https://github.com/your-org/cafe-ai-project-config-v2.git
cd cafe-ai-project-config-v2
cp .env.example .env
```

### 2. Setup MySQL (hoặc dùng SQLite fallback)

```sql
CREATE DATABASE cafe_ordering_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cafe_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON cafe_ordering_db.* TO 'cafe_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Setup Backend

```bash
cd backend

# Windows
python -m venv .venv
.venv\Scripts\activate

# Linux/macOS
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create admin account
python manage.py createsuperuser

# Start dev server
python manage.py runserver
```

Backend API: `http://localhost:8000/api`

### 4. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:3000`

---

## ⚙️ Environment Variables

See [docs/environment.md](docs/environment.md) for full documentation.

Key variables in `.env`:

| Variable | Description |
|---|---|
| `DJANGO_SECRET_KEY` | Django secret key (change in production) |
| `DJANGO_DEBUG` | `True` for dev, `False` for production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts |
| `PAYMENT_WEBHOOK_SECRET` | Webhook signature secret |
| `USE_SQLITE` | `True` to use SQLite instead of MySQL |
| `DATABASE_HOST` | MySQL host |
| `DATABASE_NAME` | MySQL database name |
| `DATABASE_USER` | MySQL username |
| `DATABASE_PASSWORD` | MySQL password |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins |
| `VITE_API_BASE_URL` | Frontend API base URL |

> ⚠️ **Never commit `.env` with real secrets to version control.**

---

## 🔧 Running Development

```bash
# Backend (from /backend, venv activated)
python manage.py runserver

# Frontend (from /frontend)
npm run dev

# Run backend migrations
python manage.py migrate

# Run backend tests
python manage.py test tests

# Frontend lint
npm run lint
```

---

## 👤 Tài Khoản Test

Các tài khoản sẵn có để test trực tiếp (đã seed vào database):

| Vai trò | Email | Mật khẩu | Ghi chú |
|---------|-------|----------|---------|
| 🛒 Customer | `khach@goodcoffee.vn` | `khach123` | Tài khoản khách hàng thường |
| 🔐 Admin | `admin2@goodcoffee.vn` | `admin123` | Tài khoản quản trị |

> ⚠️ **Chỉ dùng trong môi trường development/test. Không dùng mật khẩu này trên production.**

Đăng nhập tại: `http://localhost:3000/login`

Admin dashboard: `http://localhost:3000/admin`

---

## 🧪 Testing

```bash
# All backend tests
cd backend
python manage.py test tests

# Specific test module
python manage.py test tests.test_auth
python manage.py test tests.test_orders
python manage.py test tests.test_payments
python manage.py test tests.test_cart
python manage.py test tests.test_categories_products
python manage.py test tests.test_admin

# Frontend lint check
cd frontend
npm run lint
```

See [docs/testing.md](docs/testing.md) for details.

---

## 🏭 Production

```bash
# 1. Start Gunicorn backend
cd backend
gunicorn --bind 127.0.0.1:8000 config.wsgi:application

# 2. Build Frontend SPA
cd frontend
npm run build

# 3. Serve frontend/dist static files via Nginx & proxy /api/ to Gunicorn
```

See [docs/deployment.md](docs/deployment.md) for full native production guide.

---

## 🔍 Troubleshooting

| Problem | Solution |
|---|---|
| Database connection failed | Check `DATABASE_*` env vars; ensure MySQL is running |
| CORS error in browser | Add frontend URL to `CORS_ALLOWED_ORIGINS` |
| 401 Unauthorized | Token expired — re-login to get new JWT |
| Frontend cannot reach API | Check `VITE_API_BASE_URL` in frontend `.env` |
| Migration failed | Run `python manage.py migrate --noinput` |
| Static files missing | Run `python manage.py collectstatic --noinput` |

See [docs/troubleshooting.md](docs/troubleshooting.md) for more.

---

## 🔀 Git Workflow

```bash
# Feature
git checkout -b feature/feature-name
git commit -m "feat: description"
git push origin feature/feature-name

# Bug fix
git checkout -b fix/bug-name
git commit -m "fix: description"
```

Commit prefixes: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`.

See [docs/git-workflow.md](docs/git-workflow.md) for full workflow.

---

## 📚 Documentation

| Document | Description |
|---|---|
| [docs/README.md](docs/README.md) | Documentation index |
| [docs/architecture.md](docs/architecture.md) | System architecture |
| [docs/api.md](docs/api.md) | API reference |
| [docs/authentication.md](docs/authentication.md) | Auth & JWT |
| [docs/database.md](docs/database.md) | Database schema & ERD |
| [docs/features.md](docs/features.md) | Feature list |
| [docs/order-flow.md](docs/order-flow.md) | Order lifecycle |
| [docs/payment.md](docs/payment.md) | Payment system |
| [docs/admin.md](docs/admin.md) | Admin guide |
| [docs/environment.md](docs/environment.md) | Environment variables |
| [docs/deployment.md](docs/deployment.md) | Native production deployment |
| [docs/backup-recovery.md](docs/backup-recovery.md) | Backup & restore |
| [docs/testing.md](docs/testing.md) | Testing guide |
| [docs/troubleshooting.md](docs/troubleshooting.md) | Common issues |
| [docs/coding-conventions.md](docs/coding-conventions.md) | Code standards |
| [docs/git-workflow.md](docs/git-workflow.md) | Git workflow |
| [docs/maintenance.md](docs/maintenance.md) | Maintenance guide |
| [docs/release-checklist.md](docs/release-checklist.md) | Release checklist |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
