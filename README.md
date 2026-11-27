# Vitthal Khadse: Portfolio

Full-stack portfolio. React + Vite frontend, Node.js + Express backend, Docker, GitHub Actions CI.

## Run locally (2 terminals)
```bash
cd backend  && npm install && npm run dev     # http://localhost:4000
cd frontend && npm install && npm run dev     # http://localhost:5173
```

## Run with Docker
```bash
docker compose up --build                     # http://localhost:4000
```

## Edit your content
All text, links, skills and projects live in `backend/data/profile.json`. Add your LinkedIn URL there. Contact messages are saved in `backend/data/messages.json`.

## Structure
```
frontend/   React app (src/App.jsx, src/styles.css)
backend/    Express API: /api/profile, /api/contact, /api/health
Dockerfile  multi-stage build, backend serves the built frontend
.github/    CI: build frontend, check backend, build image
```
