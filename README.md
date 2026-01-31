# Student Performance Prediction Platform

## Overview
An LLM-powered platform for predicting student performance, offering insights, and visualizing data.

## Structure
- **frontend/**: React + Vite application (Dashboard UI).
- **backend/**: FastAPI application (AI/ML Logic).

## Setup & Running

### Frontend (UI)
The frontend is currently running.
Access it at: [http://localhost:5173/](http://localhost:5173/)
To restart:
```bash
cd frontend
npm install
npm run dev
```

### Backend (API)
*Requires Python 3.8+*
1. Open a terminal in the `backend` folder.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the server:
   ```bash
   uvicorn main:app --reload
   ```
The API will run at `http://localhost:8000`.
The frontend will automatically connect to it. If the backend is down, the frontend uses mock data for demonstration.
