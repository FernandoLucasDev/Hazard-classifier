Frontend (Vite + React + TypeScript)

1. Install
   cd frontend
   npm install

2. Run dev
   npm run dev
   open http://localhost:5173

3. Environment
   Copy frontend/.env.example -> frontend/.env and set VITE_API_BASE if backend runs elsewhere.

The app expects the backend endpoints:
- GET /api/bookings
- POST /api/classify
