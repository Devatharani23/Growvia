# Growvia
**Discover. Develop. Grow.**  
A full-stack career management platform starter built with React, Express, MongoDB and JWT.

## What is included
- Dashboard with live application metrics
- Job discovery with search and filters
- Job saving and eligibility evaluation
- Application pipeline with status updates
- Skill inventory and skill-gap comparison
- Interview question notebook and interview records
- Career roadmap milestones
- Resume upload endpoint and structured resume-analysis placeholder
- Protected API routes and user authentication

> Resume scoring is an explainable heuristic estimate, not a guarantee of ATS compatibility. The current analyzer extracts basic text and checks sections/keywords. Advanced NLP/LLM feedback is intentionally a later milestone.

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas account

## Run locally

### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Set `MONGODB_URI` and `JWT_SECRET` in `server/.env`.

### 2. Frontend
In another terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).

### Demo data
Register an account, then use **Settings → Load demo data**. Demo data is created for the signed-in user.

## Project structure
```text
Growvia/
  client/       React + Vite frontend
  server/       Express REST API + Mongoose
```

## Main API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/dashboard`
- `GET|POST /api/jobs`
- `POST /api/jobs/:id/save`
- `POST /api/jobs/:id/eligibility`
- `GET|POST|PATCH|DELETE /api/applications`
- `GET|POST|PATCH|DELETE /api/skills`
- `GET|POST|PATCH|DELETE /api/roadmap`
- `GET|POST|PATCH|DELETE /api/interviews`
- `POST /api/resumes/analyze` (PDF/DOCX upload)

## Notes before public deployment
- Use a strong, unique JWT secret.
- Configure HTTPS and secure hosting for uploaded resumes.
- Add rate limiting, email verification, password reset and malware scanning before production use.
- Review privacy and retention requirements for uploaded CVs.
- Add automated tests and CI before calling the project production-ready.

## Profile and nationwide job discovery update

The workspace now includes a **My Profile** section with personal details, profile photo, address, education, experience/internships, skills and proficiency levels, certifications, projects, career preferences, target roles, and LinkedIn/GitHub/portfolio links. Profile details are saved to the signed-in user's MongoDB document. Profile photos accept JPG, PNG, or WEBP up to 3 MB and are stored in `server/uploads`.

The **Discover Jobs** page now defaults to **All India** and includes location filters for major Indian cities and remote roles. It searches all job records available in the connected Growvia database rather than restricting results to one city. Important: this starter currently has manual/demo job records only. It does not yet connect to live job boards or automatically fetch verified openings from across India. Connect a legitimate job-feed/API provider before presenting listings as live vacancies.
