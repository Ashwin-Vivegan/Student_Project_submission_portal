# Design Project Submission Portal

A full-stack academic submission portal for MCA final-year students.

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Axios, React Router
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, Multer

## Prerequisites

- Node.js v18+
- MongoDB running locally on port `27017`

## Setup

### 1. Backend

```bash
cd backend
npm install
```

Edit `backend/.env` if needed:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/submission_portal
JWT_SECRET=mca_submission_portal_secret_2024
```

Start:
```bash
npm run dev
```

Server runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

## Creating an Admin Account

Since the register page creates `student` accounts by default, create an admin via API:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Admin\",\"email\":\"admin@portal.com\",\"password\":\"admin123\",\"role\":\"admin\"}"
```

Or use Postman with POST `http://localhost:5000/api/auth/register` and body:
```json
{
  "name": "Admin",
  "email": "admin@portal.com",
  "password": "admin123",
  "role": "admin"
}
```

## API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | None | Register user |
| POST | `/api/auth/login` | None | Login user |
| POST | `/api/submission/create` | Student | Submit project |
| GET | `/api/submission/my` | Student | Own submissions |
| GET | `/api/submission/all` | Admin | All submissions |
| PUT | `/api/submission/status/:id` | Admin | Update status |
| DELETE | `/api/submission/:id` | Admin | Delete submission |

## File Upload

- Allowed formats: PDF, PPT, PPTX
- Max size: 20MB
- Files stored in `backend/uploads/`
