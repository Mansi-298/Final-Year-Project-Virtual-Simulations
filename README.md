# EcoBin - Smart AI Waste Management System

Full-stack digital twin platform for AI-based waste segregation.

## Stack
- Frontend: React (Vite), Tailwind CSS, React Three Fiber, Framer Motion
- Backend: Flask REST APIs
- Database: MongoDB
- AI: Gemini API

## Required Environment

### Backend (`backend/.env`)
Copy from `backend/.env.example` and fill:
- `MONGO_URI`
- `MONGO_DB_NAME`
- `GEMINI_API_KEY`

### Frontend (`frontend/.env`)
Copy from `frontend/.env.example`:
- `VITE_API_BASE_URL=http://127.0.0.1:5000`

## Run

### 1) Backend
```bash
cd backend
..\backend\.venv\Scripts\python app.py
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```

## APIs
- `POST /classify` (multipart image) -> `{ category, confidence }`
- `POST /assistant` -> `{ response }`
- `GET /bins` -> bin counts
- `POST /bins/update` -> increments selected category bin
- `GET /marketplace` -> product cards

## Category Mapping (Strict)
- Paper (`0`)
- Metal (`1`)
- Plastic (`2`)
- Other (`3`)
