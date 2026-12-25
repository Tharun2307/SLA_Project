# CampusTickets — Gamified SLA Ticket Management System

## Live Links

- **Live Web App (Share this link):** https://sla-project-kappa.vercel.app
- **Backend API (Render):** https://campus-tickets-api.onrender.com
- **Backend Health Check:** https://campus-tickets-api.onrender.com/api/health

> **Note:** The backend runs on Render's free tier and spins down after ~15 minutes of inactivity, so the first request after an idle period may take ~30–50 seconds to wake up.

---

## Tech Stack

- **Frontend:** React 19 + Vite + Tailwind CSS v4 (hosted on **Vercel**, root directory `frontend`)
- **Backend:** Spring Boot 3.2.5 / Java 17 + Spring Security (JWT) (hosted on **Render** via `backend/Dockerfile`)
- **Database:** MongoDB (hosted on **MongoDB Atlas**)

---

## Project Structure

- `frontend/` — React + Vite client (`VITE_API_URL` configures the backend URL in production; falls back to `/api` Vite proxy locally)
- `backend/` — Spring Boot REST API (`Dockerfile`, `application.properties`, `application-prod.properties`)
- `render.yaml` — Render Blueprint configuration

---

## Running Locally

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://localhost:27017/campus_tickets`.

### 2. Start the Backend
```bash
cd backend
./mvnw spring-boot:run
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
