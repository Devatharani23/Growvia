# Growvia

**Discover. Develop. Grow.**

Growvia is a full-stack Smart Job Application Platform designed to help job seekers manage their career journey in one place. It brings together job discovery, application tracking, profile management, skill-gap analysis, resume analysis, and interview preparation.

---

## 🚀 Key Features

### 1. Dashboard
- View application statistics and career progress.
- Monitor job application activity through dashboard metrics.

### 2. Job Discovery
- Explore job records across India.
- Search and filter jobs by location.
- Includes major Indian cities and remote opportunities.
- Save jobs and evaluate eligibility.

> **Note:** Job listings currently come from manual and demo records stored in the Growvia database. Live job-board integration is not yet implemented.

### 3. Smart Eligibility Checker
- Evaluate candidate eligibility for job opportunities.
- Compare candidate skills against job requirements.

### 4. Application Tracker
- Manage job applications in one place.
- Track application progress through status updates.
- Maintain an organised application pipeline.

### 5. My Profile
- Personal information and profile photo.
- Education and experience.
- Internships, certifications, and projects.
- Skills and proficiency levels.
- Career preferences and target roles.
- LinkedIn, GitHub, and portfolio links.

Profile details are saved to the signed-in user's MongoDB document.

### 6. ResumeIQ
- Upload resumes for structured analysis.
- Extract basic text from PDF and DOCX files.
- Check resume sections and relevant keywords.

> Resume scoring is an explainable heuristic estimate, not a guarantee of ATS compatibility. Advanced NLP/LLM feedback is a future enhancement.

### 7. Skill Gap Analyzer
- Compare existing skills with job requirements.
- Identify areas where additional learning may be useful.

### 8. Interview Preparation
- Maintain an interview question notebook.
- Record interview details and preparation progress.

### 9. Career Roadmap
- Create career milestones.
- Track progress towards professional goals.

---


## 📸 Application Screenshots



## 📸 Application Screenshots

Explore the different features of Growvia through the screenshots below.

### 1. Login
![Growvia Login](Screenshot/Screenshot%202026-12-08%20143813.png)

### 2. My Profile
![My Profile](Screenshot/Screenshot%202026-12-08%20143440.png)

### 3. Discover Jobs
![Discover Jobs](Screenshot/Screenshot%202026-12-08%20143401.png)

### 4. Application Tracker
![Application Tracker](Screenshot/Screenshot%202026-12-08%20143256.png)

### 5. ResumeIQ
![ResumeIQ](Screenshot/Screenshot%202026-12-08%20143227.png)

### 6. Career Roadmap
![Career Roadmap](Screenshot/Screenshot%202026-12-08%20142909.png)

### 7. Career Analytics
![Career Analytics](Screenshot/Screenshot%202026-12-08%20142454.png)




## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT |
| API | REST API |
| File Processing | PDF/DOCX upload and text extraction |

---

## 📁 Project Structure

```text
Growvia/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── .env.example
│
├── server/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── index.js
│   │   ├── models.js
│   │   └── interviewPrepModels.js
│   ├── uploads/
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js 20 or later
- MongoDB local instance or MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Devatharani23/Growvia.git
cd Growvia
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file using the example configuration:

```bash
cp .env.example .env
```

Configure the required environment variables, including:

- `MONGODB_URI`
- `JWT_SECRET`

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Start the frontend:

```bash
npm run dev
```

Open the Vite development URL, normally:

```text
http://localhost:5173
```

### 4. Demo Data

Register an account and navigate to:

**Settings → Load demo data**

Demo data is created for the signed-in user.

---

## 🔌 Main API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | User registration |
| POST | /api/auth/login | User login |
| GET | /api/dashboard | Dashboard metrics |
| GET / POST | /api/jobs | Job discovery |
| POST | /api/jobs/:id/save | Save a job |
| POST | /api/jobs/:id/eligibility | Eligibility evaluation |
| GET / POST / PATCH / DELETE | /api/applications | Application management |
| GET / POST / PATCH / DELETE | /api/skills | Skill management |
| GET / POST / PATCH / DELETE | /api/roadmap | Career roadmap |
| GET / POST / PATCH / DELETE | /api/interviews | Interview records |
| POST | /api/resumes/analyze | Resume analysis |

---

## 🔐 Security and Privacy

- Authentication using JSON Web Tokens (JWT).
- Protected API routes.
- Environment variables for sensitive configuration.
- Uploaded profile photos and resumes require appropriate access controls.

**Before production deployment:**
- Use a strong, unique JWT secret.
- Configure HTTPS.
- Secure uploaded files and review access permissions.
- Add rate limiting and email verification.
- Implement password reset functionality.
- Add malware scanning for uploaded documents.
- Review privacy and data-retention requirements.
- Add automated tests and CI/CD.

---

## 🗺️ Future Enhancements

- Integration with legitimate live job-feed APIs.
- Advanced resume analysis using NLP.
- More detailed career analytics.
- Automated job recommendations.
- Expanded interview preparation features.
- Automated testing and deployment.

---

## 👩‍💻 Author

**Devatharani Ramasamy**

- GitHub: [Devatharani23](https://github.com/Devatharani23)
- Project: [Growvia](https://github.com/Devatharani23/Growvia)

---

**Growvia – Discover. Develop. Grow.**