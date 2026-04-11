# LearnHub — Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            INTERNET / USERS                                  │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │  HTTPS
                            ┌──────▼──────┐
                            │    Nginx     │  Reverse Proxy + Rate Limiting
                            │  (Port 80/443)│  SSL Termination
                            └──────┬───────┘
                    ┌──────────────┼──────────────┐
                    │              │              │
             ┌──────▼──────┐      │      ┌───────▼──────┐
             │  Next.js    │      │      │   FastAPI     │
             │  Frontend   │      │      │   Backend     │
             │  (Port 3000)│      │      │  (Port 8000)  │
             │             │      │      │               │
             │  • Pages    │      │      │  • REST API   │
             │  • Redux    │      │      │  • JWT Auth   │
             │  • Tailwind │      │      │  • Auto-grade │
             └─────────────┘      │      └──────┬────────┘
                                  │             │
                          ┌───────▼──────────────┼──────────────┐
                          │                      │              │
                   ┌──────▼──────┐      ┌────────▼─────┐  ┌────▼─────────┐
                   │ PostgreSQL  │      │    Redis     │  │Elasticsearch │
                   │  (Port 5432)│      │  (Port 6379) │  │  (Port 9200) │
                   │             │      │              │  │              │
                   │  • users    │      │  • Sessions  │  │  • Courses   │
                   │  • courses  │      │  • Caching   │  │    Search    │
                   │  • lessons  │      │  • Rate Lim  │  │  • Full-text │
                   │  • exercises│      └──────────────┘  └─────────────┘
                   │  • progress │
                   └─────────────┘
```

---

## Database Schema

```
┌─────────────┐       ┌──────────────┐       ┌────────────┐
│   users     │       │   courses    │       │  modules   │
├─────────────┤       ├──────────────┤       ├────────────┤
│ id (uuid)   │──┐    │ id (uuid)    │──┐    │ id (uuid)  │──┐
│ email       │  │    │ title        │  │    │ course_id  │  │
│ username    │  │    │ slug         │  │    │ title      │  │
│ password    │  │    │ description  │  │    │ order      │  │
│ full_name   │  │    │ level        │  │    └────────────┘  │
│ avatar_url  │  │    │ status       │  │                    │
│ role        │  │    │ price        │  │    ┌────────────┐  │
│ is_active   │  │    │ instructor_id│◄─┘    │  lessons   │  │
│ created_at  │  │    │ rating       │       ├────────────┤  │
└──────┬──────┘  │    │ enrollment_ct│       │ id (uuid)  │  │
       │         │    └──────┬───────┘       │ module_id  │◄─┘
       │         │           │               │ title      │
       │    ┌────▼──────┐    │    ┌──────────│ lesson_type│
       │    │enrollments│    │    │          │ order      │
       │    ├───────────┤    │    │          └────┬───────┘
       │    │ id        │    │    │               │
       │    │ student_id│◄───┘    │    ┌──────────┼──────────┐
       │    │ course_id │◄────────┘    │          │          │
       │    │ enrolled_at│            ▼          ▼          ▼
       │    │ completion│      ┌────────┐  ┌─────────┐ ┌──────────┐
       │    └───────────┘      │ videos │  │articles │ │exercises │
       │                       ├────────┤  ├─────────┤ ├──────────┤
       │    ┌──────────┐       │youtube_│  │content  │ │question  │
       └───►│ progress │       │cdn_url │  │reading  │ │type      │
            ├──────────┤       │duration│  │_time    │ │options   │
            │student_id│       └────────┘  └─────────┘ │points    │
            │lesson_id │                               └────┬─────┘
            │watch_pct │                                    │
            │is_complete│                        ┌──────────┘
            └──────────┘                         ▼
                                       ┌──────────────────┐
                                       │ exercise_answers │
                                       ├──────────────────┤
                                       │ exercise_id      │
                                       │ student_id       │
                                       │ answer           │
                                       │ is_correct       │
                                       │ points_earned    │
                                       │ attempt_number   │
                                       └──────────────────┘
```

---

## Backend API Reference

### Authentication
| Method | Endpoint              | Description              | Auth |
|--------|-----------------------|--------------------------|------|
| POST   | /api/v1/auth/register | Register new account     | No   |
| POST   | /api/v1/auth/login    | Login, get JWT tokens    | No   |
| POST   | /api/v1/auth/refresh  | Refresh access token     | No   |
| GET    | /api/v1/auth/me       | Get current user profile | Yes  |

### Courses
| Method | Endpoint                              | Description            | Role    |
|--------|---------------------------------------|------------------------|---------|
| GET    | /api/v1/courses                       | List published courses | Public  |
| GET    | /api/v1/courses/my                    | My courses             | Teacher |
| GET    | /api/v1/courses/{id}                  | Course detail          | Public  |
| POST   | /api/v1/courses                       | Create course          | Teacher |
| PATCH  | /api/v1/courses/{id}                  | Update course          | Teacher |
| DELETE | /api/v1/courses/{id}                  | Delete course          | Teacher |
| POST   | /api/v1/courses/{id}/enroll           | Enroll in course       | Student |
| POST   | /api/v1/courses/{id}/modules          | Add module             | Teacher |

### Lessons
| Method | Endpoint                              | Description            | Role    |
|--------|---------------------------------------|------------------------|---------|
| GET    | /api/v1/lessons/module/{moduleId}     | List lessons in module | Auth    |
| GET    | /api/v1/lessons/{id}                  | Get lesson detail      | Auth    |
| POST   | /api/v1/lessons/module/{moduleId}     | Create lesson          | Teacher |
| PATCH  | /api/v1/lessons/{id}                  | Update lesson          | Teacher |
| POST   | /api/v1/lessons/{id}/progress         | Update video progress  | Student |

### Exercises
| Method | Endpoint                              | Description            | Role    |
|--------|---------------------------------------|------------------------|---------|
| GET    | /api/v1/exercises/lesson/{lessonId}   | List exercises (public)| Student |
| POST   | /api/v1/exercises/lesson/{lessonId}   | Create exercise        | Teacher |
| POST   | /api/v1/exercises/{id}/submit         | Submit & auto-grade    | Student |

### Analytics
| Method | Endpoint                         | Description                | Role    |
|--------|----------------------------------|----------------------------|---------|
| GET    | /api/v1/analytics/admin/summary  | Platform-wide stats        | Admin   |
| GET    | /api/v1/analytics/admin/courses  | Per-course analytics       | Admin   |
| GET    | /api/v1/analytics/me/activity    | My daily activity          | Student |
| GET    | /api/v1/analytics/me/courses     | My course progress          | Student |

---

## Frontend Structure

```
src/
├── app/                      # Next.js 14 App Router
│   ├── (auth)/
│   │   ├── login/page.tsx    # Sign-in form
│   │   └── register/page.tsx # Registration form
│   ├── courses/
│   │   ├── page.tsx          # Course catalog with filters
│   │   └── [courseId]/
│   │       ├── page.tsx      # Course detail & enrollment
│   │       └── lessons/[lessonId]/page.tsx  # Lesson viewer
│   ├── dashboard/page.tsx    # Student dashboard
│   ├── teacher/page.tsx      # Teacher course management
│   ├── admin/page.tsx        # Admin panel (users + analytics)
│   └── page.tsx              # Landing page
├── components/
│   ├── ui/                   # Button, Input, Card, Modal, Progress
│   ├── layout/               # Navbar, Sidebar
│   ├── course/               # CourseCard, CourseForm
│   ├── video/                # VideoPlayer (YouTube/CDN + progress)
│   ├── exercise/             # ExerciseEngine, MultipleChoice, TextAnswer
│   └── analytics/            # Charts (Recharts)
├── store/                    # Redux Toolkit slices
│   ├── authSlice.ts
│   ├── courseSlice.ts
│   └── progressSlice.ts
├── hooks/
│   └── useAuth.ts            # Auth hook + route protection
├── lib/
│   ├── api.ts                # Axios client with JWT refresh
│   └── utils.ts              # Utility functions
└── types/index.ts            # TypeScript interfaces
```

---

## Exercise Auto-Grading Logic

```
Submit answer
      │
      ▼
  Fetch Exercise
      │
      ├── multiple_choice ──► compare index/text to correct_index
      │                       ✓ exact match → full points
      │
      ├── numeric          ──► |submitted - correct| ≤ tolerance
      │                       ✓ within tolerance → full points
      │
      └── text             ──► case-insensitive string match
                              OR 70%+ keyword coverage
                              ✓ either condition → full points
      │
      ▼
  Store ExerciseAnswer (is_correct, points_earned, attempt_number)
      │
      ▼
  Return AnswerResult {is_correct, points, correct_answer, explanation}
```

---

## Role-Based Access Control

| Feature                    | Student | Teacher | Admin |
|----------------------------|:-------:|:-------:|:-----:|
| Browse courses             | ✓       | ✓       | ✓     |
| Enroll in courses          | ✓       | ✓       | ✓     |
| Watch videos / read        | ✓       | ✓       | ✓     |
| Submit exercises           | ✓       | ✓       | ✓     |
| View own dashboard         | ✓       | ✓       | ✓     |
| Create / edit courses      |         | ✓       | ✓     |
| Create lessons / exercises |         | ✓       | ✓     |
| View student enrollments   |         | ✓       | ✓     |
| Manage all users           |         |         | ✓     |
| Approve course publication |         |         | ✓     |
| View platform analytics    |         |         | ✓     |

---

## Infrastructure Components

| Component     | Technology        | Purpose                        |
|---------------|-------------------|--------------------------------|
| Frontend      | Next.js 14        | SSR/CSR React app              |
| Backend       | FastAPI           | REST API, business logic       |
| Database      | PostgreSQL 16     | Primary data store             |
| Cache         | Redis 7           | Session cache, rate limiting   |
| Search        | Elasticsearch 8   | Full-text course search        |
| Reverse Proxy | Nginx             | TLS, rate limiting, load bal.  |
| Container     | Docker + Compose  | Local development              |
| Orchestration | Kubernetes        | Production deployment          |
| Autoscaling   | HPA               | CPU/memory-based pod scaling   |
| TLS           | cert-manager      | Auto Let's Encrypt certs       |
