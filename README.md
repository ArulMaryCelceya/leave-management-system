# College Leave Management System (MERN)

Full-stack **Leave Management System for College Students** using the **MERN stack**.

## Features

### Student
- **JWT login**
- **Apply Leave** (monthly limit: **max 6 days/month**; shows **"Monthly Leave Limit Reached"**)
- **Leave history + status** (Pending / Approved / Rejected)
- **Admin response shown**
- **Notice board**

### Admin (HOD)
- View **all leave applications**
- **Approve / Reject** with **response message**
- Track student leave count (shown in table)
- **Analytics dashboard**: cards + monthly chart
- **Notice CRUD**: create/edit/delete

## Tech

### Frontend
- React (Create React App)
- Tailwind CSS v3
- React Router
- Axios
- Extra UI: toasts, modals, icons, animations, charts

### Backend
- Node.js + Express
- MongoDB (Mongoose)
- JWT authentication + role-based access (Student/Admin)

## Database

Local MongoDB connection used by backend:
- `mongodb://localhost:27017/college-leave-system`

Collections (models):
- `users`: name, email, password, role, studentId, department
- `leaves`: studentId, startDate, endDate, days, reason, status, adminResponse, createdAt
- `notices`: title, description, createdAt

## API Endpoints

### Auth
- `POST /api/register`
- `POST /api/login`

### Leave
- `POST /api/leave/apply` (Student)
- `GET /api/leave/student` (Student)
- `GET /api/leave/all` (Admin)
- `PUT /api/leave/approve` (Admin)
- `PUT /api/leave/reject` (Admin)

### Notice
- `POST /api/notice/create` (Admin)
- `PUT /api/notice/edit` (Admin)
- `GET /api/notice/all` (Student/Admin)
- `DELETE /api/notice/delete` (Admin)

### Analytics
- `GET /api/analytics/overview` (Admin)
- `GET /api/analytics/monthly?months=6` (Admin)

## Project Structure

```
college-leave-management-system/
  client/   (React + Tailwind)
  server/   (Express API)
```

Backend structure:
```
server/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
  index.js
```

Frontend structure:
```
client/src/
  components/
  context/
  layouts/
  pages/
    admin/
    student/
  services/
  utils/
```

## Setup (Windows)

### 1) Prerequisites
- Node.js 18+ recommended
- MongoDB running locally (MongoDB Community Server)

### 2) Backend env
Create `server/.env` using `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/college-leave-system
JWT_SECRET=change_me_super_secret
ADMIN_REGISTER_CODE=admin123
```

### 3) Install dependencies

```bash
cd college-leave-management-system
npm install
cd server && npm install
cd ../client && npm install
```

### 4) Run in development (client + server)

From project root:

```bash
cd college-leave-management-system
npm run dev
```

- React app: `http://localhost:3000`
- API: `http://localhost:5000`

### 5) Build frontend

```bash
cd college-leave-management-system/client
npm run build
```

## Notes
- Admin registration requires `adminCode` in `POST /api/register` that matches `ADMIN_REGISTER_CODE` from backend `.env`.
- Student leave **monthly limit** counts **non-rejected** leaves (Pending + Approved) and validates per-calendar-month (handles date ranges that cross months).

