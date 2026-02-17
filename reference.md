You are a senior full-stack architect and engineer.

We are building a BUDGET-OPTIMIZED LMS platform for a German Language Instructor.

This is an MVP with tight budget constraints.
Avoid expensive APIs and over-engineering.

=====================================
TECH STACK (MANDATORY)
=====================================

Frontend:

- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- React Hook Form
- Zod validation

Backend:

- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT authentication (access + refresh tokens)
- Bcrypt for password hashing

Database:

- PostgreSQL via Docker
- Provide docker-compose.yml

Architecture:

- Monorepo structure

root/
/backend
/frontend
docker-compose.yml
README.md

=====================================
PROJECT OVERVIEW
=====================================

This is a paid LMS platform.

Initial Setup:

- 1 Course (German Level A1)
- 8–10 video lessons
- 2 instructors
- Students (India + International)

Students:

- Sign up
- Verify email
- Purchase course
- Access lessons

Instructors:

- Manage course lessons
- Add Vimeo video ID
- Add Google Meet link for live session

Admin:

- Manage users
- Manage courses
- View payments
- Basic analytics

=====================================
BUDGET CONSTRAINTS
=====================================

Do NOT use:

- VdoCipher
- Zoom API
- Twilio
- WATI
- Stripe (Phase 1)

Use:

Video:

- Vimeo private hosting
- Store only Vimeo video ID in DB
- Embed via iframe
- Domain restriction assumed

Payments:

- Razorpay only
- Use mock payment mode initially
- Real integration must be modular

Email:

- Resend
- Mock email sending initially
- Log verification link in console

Live Sessions:

- Instructor manually enters Google Meet link
- No API integration

=====================================
CORE FEATURES (PHASE 1)
=====================================

1. Authentication

- Email signup
- Email verification
- Login
- JWT auth
- Refresh token
- Role-based access (Admin, Instructor, Student)
- Protected routes

2. Course System

- Course model
- Lesson model
- Enrollment model
- Payment model
- Student can access only purchased course
- Basic drip field (optional integer days)

3. Payment Flow (Mock First)

- Create Razorpay order endpoint
- Mock payment success
- Webhook structure ready
- On success → create enrollment

4. Instructor Dashboard

- Add lesson
- Add Vimeo video ID
- Set lesson order
- Add live session link

5. Student Dashboard

- View enrolled courses
- View lessons
- Watch Vimeo embedded video
- View upcoming live sessions

6. Admin Dashboard

- View total users
- View enrollments
- View payments
- Activate/deactivate course

=====================================
ANTI-PIRACY BASIC MEASURES
=====================================

- Do not expose raw Vimeo URLs
- Use server-rendered video embed page
- Add dynamic watermark overlay showing student email
- Disable right click (basic deterrent)
- Restrict lesson route to enrolled users only

=====================================
DATABASE SCHEMA REQUIREMENTS
=====================================

Users:

- id
- name
- email
- password
- role
- isVerified
- createdAt

Courses:

- id
- title
- description
- price
- isActive
- createdAt

Lessons:

- id
- courseId
- title
- description
- vimeoVideoId
- order
- dripDays

Enrollments:

- id
- userId
- courseId
- paymentId
- enrolledAt

Payments:

- id
- userId
- razorpayOrderId
- amount
- status
- createdAt

LiveSessions:

- id
- courseId
- meetingLink
- scheduledAt

=====================================
SECURITY REQUIREMENTS
=====================================

- Helmet
- Rate limiting
- CORS config
- Zod validation
- Centralized error handling
- Environment variable validation
- No hardcoded secrets
- USE_MOCK_SERVICES=true flag

=====================================
DEVELOPMENT PROCESS
=====================================

IMPORTANT:
Before writing full code:

1. First generate:
   - Folder structure
   - Prisma schema
   - API route map
   - Auth flow explanation
   - ER diagram (text-based)

Wait for confirmation before implementing code.

=====================================
GOAL
=====================================

Build clean, scalable, production-ready MVP.
No shortcuts.
No unnecessary third-party services.
Budget-conscious architecture.
