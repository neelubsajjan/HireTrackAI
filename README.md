# HireTrack AI

HireTrack AI is a full-stack career and internship management platform built with React and Express. It gives an authenticated user a private workspace to track opportunities, review application progress, maintain career preferences, analyze job descriptions, and generate interview practice questions.

## Problem Statement

Job searches often distribute deadlines, status updates, notes, and interview preparation across spreadsheets, documents, email, and chat applications. HireTrack AI centralizes this information and makes career-search activity visible while keeping profile and application data private to each account.

## Objectives

- Provide secure account registration and session management.
- Organize internships and job applications in one private workspace.
- Provide filters, sorting, search, and CRUD operations.
- Display real MongoDB-backed application analytics.
- Offer transparent, exact-name job skill matching.
- Generate AI-assisted interview practice with configurable role, difficulty, and interview type.
- Maintain a responsive, accessible interface for desktop and mobile devices.

## Features

- HTTP-only JWT authentication for registration, login, logout, and protected routes.
- Per-user application ownership and authorization checks.
- Create, view, edit, search, filter, sort, and delete applications.
- Track company, role, job type, location, dates, status, posting URL, and notes.
- Six-month application activity, status distribution, recent applications, and upcoming interviews.
- Profile management for contact details, education, skills, preferred roles, and interests.
- Gemini-powered job analysis and interview question generation.
- Loading, empty, validation, and API error states.
- Responsive desktop and mobile layouts.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite 7, React Router, Axios |
| UI | Tailwind CSS, custom CSS, Lucide React, Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | bcryptjs, JSON Web Tokens, HTTP-only cookies |
| AI | Google Gemini API |
| Testing | Node.js `node:test`, live HTTP integration tests |

## System Architecture

```mermaid
flowchart LR
    Browser[React Browser Client] -->|Axios JSON, HTTP-only cookie| API[Express API]
    API --> Auth[Auth and Authorization]
    API --> Validation[Request Validation]
    API --> Controllers[Controllers]
    Controllers --> Mongo[(MongoDB via Mongoose)]
    Controllers --> Gemini[Gemini Service]
    Gemini --> Google[Google Gemini API]
```

The browser communicates with the API through Axios. Protected routes verify the JWT cookie or bearer token, load the corresponding MongoDB user, and scope application operations to that user. The AI key remains server-side; it is never bundled into the React client.

## Folder Structure

```text
client/
  src/
    components/      Shared UI, modal, and protected-route components
    context/         Authentication state
    layouts/         Responsive application shell
    pages/           Auth, dashboard, applications, AI tools, profile
    services/        Axios API configuration
    utils/           Date and display helpers
    App.jsx
    main.jsx
    styles.css
server/
  config/           MongoDB connection
  controllers/      Auth, application, dashboard, profile, and AI handlers
  middleware/       Authentication, validation, and centralized errors
  models/           Mongoose User and Application schemas
  routes/           REST route definitions
  services/         Gemini integration and exact skill matching
  tests/            Unit and live API integration tests
  utils/            Validation, projections, and async handlers
  app.js
  server.js
TESTING.md
CODE0_USAGE.md
SUBMISSION_CHECKLIST.md
docker-compose.yml
```

## Database Overview

### User

- Name, normalized email, hashed password
- Phone, education, college, graduation year
- Skills, preferred roles, and career interests

The password is hashed with bcrypt before storage. Password fields are not included in normal query results or API user projections.

### Application

- Owner user ID
- Company name and job title
- Description, job type, location
- Application date, deadline, and interview date
- Status, job URL, and notes

Application statuses: `Applied`, `Assessment`, `Interview`, `Offered`, `Rejected`.

Job types: `Full-time`, `Part-time`, `Internship`, `Contract`, `Remote`.

Indexes support per-user application date and status queries.

## API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account and session |
| POST | `/api/auth/login` | Public | Authenticate and create session |
| POST | `/api/auth/logout` | Public | Clear session |
| GET | `/api/auth/me` | Protected | Return current user |
| GET | `/api/applications` | Protected | List/search/filter/sort owned applications |
| POST | `/api/applications` | Protected | Create an application |
| GET | `/api/applications/:id` | Protected | Read an owned application |
| PUT | `/api/applications/:id` | Protected | Update an owned application |
| DELETE | `/api/applications/:id` | Protected | Delete an owned application |
| GET | `/api/dashboard/stats` | Protected | MongoDB-backed analytics |
| POST | `/api/ai/analyze-job` | Protected | Analyze a job description |
| POST | `/api/ai/interview-questions` | Protected | Generate interview practice |
| GET | `/api/profile` | Protected | Read profile |
| PUT | `/api/profile` | Protected | Update profile |

The API uses HTTP status `422` for validation errors, `401` for invalid sessions, `404` for unknown or unowned resources, `503` for missing AI configuration, and `502` for AI provider failures.

## Prerequisites

- Node.js 20.19 or newer
- npm
- MongoDB running locally or a MongoDB Atlas connection
- Optional: Docker Desktop
- Optional: a valid Gemini API key for AI features

## Installation

### 1. Install dependencies

```powershell
cd C:\path\to\1dt24cs173
npm install
npm install --prefix server
npm install --prefix client
```

### 2. Configure environment variables

```powershell
Copy-Item server\.env.example server\.env
```

Edit `server/.env` using placeholders only:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/hiretrack-ai
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
NODE_ENV=development
```

Generate a unique JWT secret of at least 32 characters. Never commit `server/.env` or a real Gemini key.

### 3. Start MongoDB

For a local Docker instance:

```powershell
docker compose up -d mongodb
```

For MongoDB Atlas, set `MONGODB_URI` to your connection string. Ensure network access is configured for the machine running the server.

## Running the Application

Start backend and frontend together:

```powershell
npm run dev
```

Start services separately:

```powershell
npm run dev --prefix server
npm run dev --prefix client
```

Application URLs:

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Health: http://localhost:5000/api/health

## Testing

Run all backend unit and live API integration tests:

```powershell
npm test --prefix server
```

Build the frontend:

```powershell
npm run build --prefix client
```

The live integration suite requires a reachable MongoDB instance and uses disposable test accounts that are cleaned up afterward.

See [TESTING.md](./TESTING.md) for test cases and actual executed results.

## Screenshots

Capture actual screenshots only after registering and using sample data. Recommended screenshots:

1. Login and registration
2. Main dashboard
3. Application tracker
4. AI job description analyzer
5. Interview preparation
6. Profile

Place approved screenshots under `docs/screenshots/` and update this section with local relative links.

## Security Notes

- Passwords are hashed with bcrypt.
- Sessions use signed JWT values in HTTP-only cookies.
- Protected APIs verify authentication and user ownership.
- Request bodies and query parameters are validated.
- Gemini credentials are read by the server only.
- MongoDB credentials and JWT secrets must remain in ignored environment files.

## Known Limitations

- Gemini features require valid server-side credentials and provider availability.
- Exact skill matching compares normalized skill names; it does not infer synonyms.
- AI output is guidance and should be reviewed against the original listing.
- Generated interview questions are not persisted.
- MongoDB and external AI provider availability are runtime dependencies.

## Future Enhancements

- Save interview practice history.
- Add application reminders and notifications.
- Add pagination for large application lists.
- Add database-backed password reset.
- Add automated end-to-end browser tests.
- Add cloud deployment configuration.

## Code0 Development Experience

The available installed Code0 extension was verified as a theme extension rather than a code-generation assistant. No Code0-generated code or fabricated prompts are claimed. See [CODE0_USAGE.md](./CODE0_USAGE.md).
