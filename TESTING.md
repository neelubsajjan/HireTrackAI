# HireTrack AI Testing Report

## Test Environment

- Operating system: Windows
- Frontend: React 19 with Vite
- Backend: Node.js, Express
- Database: MongoDB running in Docker on `127.0.0.1:27017`
- Test date: 2026-12-24
- Command: `npm test --prefix server`

## Automated Tests

| Workflow | Expected Result | Actual Result | Status |
|---|---|---|---|
| Unauthorized protected-route access | API returns `401` | HTTP `401` with sign-in message | Passed |
| User registration | Account and cookie created | HTTP `201`; disposable account and session created | Passed |
| User login | Valid credentials create session | HTTP `200`; current user returned | Passed |
| User logout | Cookie/session cleared | HTTP `204`; subsequent `/auth/me` returned `401` | Passed |
| Add application | Application persisted for current user | HTTP `201`; MongoDB document created | Passed |
| Edit application | Owned application updated | HTTP `200`; status and location updated | Passed |
| Delete application | Owned application removed | HTTP `204`; dashboard count returned to zero | Passed |
| Search and filter | Matching result returned with status filter | One matching application returned | Passed |
| Dashboard analytics | MongoDB-backed totals and status counts returned | Total and Interview status verified | Passed |
| Update profile | Skills and roles persisted | HTTP `200`; profile values returned | Passed |
| Unauthorized cross-user access | Other user cannot read or modify record | HTTP `404` for read and update | Passed |
| AI job analysis without key | Clear configuration error returned | HTTP `503` with configuration guidance | Passed |
| AI interview generation without key | Clear configuration error returned | HTTP `503` | Passed |
| Skill-match unit behavior | Exact case-insensitive matching | Unit assertions passed | Passed |
| Empty skill requirements | Match percentage is zero | Unit assertion passed | Passed |
| Gemini malformed response handling | Incomplete question set rejected | Unit assertions passed | Passed |

## Run Summary

Final backend run:

- Tests: 13
- Passed: 13
- Failed: 0

## Frontend Verification

- Production build: Passed
- Command: `npm run build --prefix client`
- Result: Vite generated the production bundle successfully.

## Not Executed with a Live Gemini Key

A real Gemini API call was not executed because no valid Gemini API key was provided. The application was verified to return controlled `503` configuration errors when the key is absent.

## Manual Browser Checklist

Use this checklist against http://localhost:5173:

1. Register an account and confirm protected pages open.
2. Log out and confirm protected routes redirect to login.
3. Log in and confirm the session persists after reload.
4. Add an internship, edit its status, and delete it.
5. Search by company and filter by status.
6. Confirm dashboard analytics reflect MongoDB records.
7. Update profile skills and preferred roles.
8. Confirm the AI pages show clear loading and configuration/error states.
9. Test protected routes from an unauthenticated browser session.
