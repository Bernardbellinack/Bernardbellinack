# LearnHub — Production-Ready Online Learning Platform

A full-stack, scalable learning platform inspired by Khan Academy, built with **Next.js 14**, **FastAPI**, **PostgreSQL**, **Redis**, **Elasticsearch**, and **Kubernetes**.

---

## Architecture At a Glance

```
Users → Nginx (SSL/Rate-limit) → Next.js (Frontend) + FastAPI (Backend)
                                        ↓
                         PostgreSQL · Redis · Elasticsearch
                                        ↓
                         Kubernetes (HPA autoscaling)
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for full diagrams, API reference, and RBAC table.

---

## Features

| Area | What's included |
|------|-----------------|
| **Auth** | Register, login, JWT access + refresh tokens, role-based access (student / teacher / admin) |
| **Courses** | Create, publish, approve workflow; modules, lessons, slug-based routing |
| **Lessons** | Video (YouTube embed + CDN), article (rich HTML), exercise |
| **Video player** | YouTube/CDN playback, seek progress tracking, auto-mark complete at 90% |
| **Exercises** | Multiple-choice, numeric, text/keyword — auto-graded server-side instantly |
| **Student dashboard** | Enrolled courses, progress %, points earned, time spent, activity chart |
| **Teacher dashboard** | Course list, student count, create-course modal |
| **Admin panel** | Platform analytics, user management (activate/deactivate), course approvals |
| **Analytics** | Daily activity area chart, course completion bar chart, admin summary cards |
| **Search** | Elasticsearch-backed full-text course search |
| **Infra** | Docker Compose (dev), Kubernetes + HPA (prod), Nginx reverse proxy |

---

## Tech Stack

**Frontend**
- Next.js 14 (App Router, SSR/CSR)
- React 18, TypeScript
- TailwindCSS 3
- Redux Toolkit + React-Redux
- Recharts (analytics charts)
- React Player (video)
- React Hook Form + Zod
- Axios (with JWT auto-refresh interceptor)

**Backend**
- Python 3.12, FastAPI
- SQLAlchemy 2 (async), Alembic
- asyncpg (PostgreSQL), Redis asyncio
- python-jose (JWT), passlib[bcrypt]
- Elasticsearch 8 client
- slowapi (rate limiting)

**Infrastructure**
- PostgreSQL 16
- Redis 7
- Elasticsearch 8
- Docker + Docker Compose
- Kubernetes + HPA
- Nginx

---

## Quick Start (Docker Compose)

```bash
# 1. Clone & configure
git clone https://github.com/your-org/learnhub.git
cd learnhub

# 2. Backend env
cp backend/.env.example backend/.env
# Edit backend/.env and set SECRET_KEY at minimum

# 3. Start all services
cd infrastructure
docker compose up --build

# 4. Run DB migrations (first time)
docker compose exec backend alembic upgrade head
```

| Service       | URL                        |
|---------------|----------------------------|
| Frontend      | http://localhost:3000       |
| Backend API   | http://localhost:8000       |
| Swagger docs  | http://localhost:8000/docs  |
| ReDoc         | http://localhost:8000/redoc |

---

## Development Setup (without Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set up .env (copy .env.example and fill values)
cp .env.example .env

# Run migrations
alembic upgrade head

# Start API server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
```

---

## Database Migrations

```bash
# Create a new migration
alembic revision --autogenerate -m "add_feature"

# Apply migrations
alembic upgrade head

# Rollback one step
alembic downgrade -1
```

---

## Production Deployment (Kubernetes)

```bash
# 1. Build & push images
docker build -t your-registry/learnhub-backend:latest ./backend --target production
docker build -t your-registry/learnhub-frontend:latest ./frontend
docker push your-registry/learnhub-backend:latest
docker push your-registry/learnhub-frontend:latest

# 2. Update image references in k8s manifests

# 3. Apply manifests
kubectl apply -f infrastructure/k8s/namespace.yaml
kubectl apply -f infrastructure/k8s/postgres-statefulset.yaml
kubectl apply -f infrastructure/k8s/redis-deployment.yaml
kubectl apply -f infrastructure/k8s/elasticsearch-statefulset.yaml
kubectl apply -f infrastructure/k8s/backend-deployment.yaml
kubectl apply -f infrastructure/k8s/frontend-deployment.yaml
kubectl apply -f infrastructure/k8s/ingress.yaml

# 4. Run DB migrations via job
kubectl exec -n learnhub deploy/backend -- alembic upgrade head

# 5. Verify
kubectl get pods -n learnhub
```

---

## Project Structure

```
learnhub/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # auth, courses, lessons, exercises, analytics, users
│   │   ├── core/            # config, security, database, redis
│   │   ├── models/          # SQLAlchemy ORM models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # Business logic (grading, analytics)
│   │   └── main.py
│   ├── alembic/             # DB migrations
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages
│   │   ├── components/      # UI, layout, course, video, exercise, analytics
│   │   ├── store/           # Redux slices (auth, courses, progress)
│   │   ├── hooks/           # useAuth, useProgress
│   │   ├── lib/             # Axios API client, utils
│   │   └── types/           # TypeScript types
│   ├── tailwind.config.ts
│   ├── next.config.ts
│   └── Dockerfile
├── infrastructure/
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   ├── nginx/nginx.conf
│   └── k8s/                 # Namespace, StatefulSets, Deployments, HPA, Ingress
├── docs/
│   └── ARCHITECTURE.md      # Diagrams, API reference, RBAC table
└── README.md
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `SECRET_KEY` | JWT signing key (min 32 chars) | `openssl rand -hex 32` |
| `DATABASE_URL` | PostgreSQL async DSN | `postgresql+asyncpg://...` |
| `REDIS_URL` | Redis URL | `redis://:pass@localhost:6379/0` |
| `ELASTICSEARCH_URL` | ES endpoint | `http://localhost:9200` |
| `ALLOWED_ORIGINS` | CORS origins (comma separated) | `http://localhost:3000` |

### Frontend

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend base URL |

---

## License

MIT — see LICENSE file.
