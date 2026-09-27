# Project Setup Guide

## Requirements
- Node.js >= 18 (Tested on v24)
- Python >= 3.10 (Tested on v3.12)
- MySQL Server >= 8.0

## 1. Environment Setup
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

## 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173`

## 3. Backend Setup
```bash
cd backend
python -m venv .venv
# Windows:
.\.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
python manage.py runserver 8000
```
Backend API runs at: `http://localhost:8000/api`
Health Check: `http://localhost:8000/api/health`
