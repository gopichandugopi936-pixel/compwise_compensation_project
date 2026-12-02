NAME: MARNENI GOPICHAND
PRN: 250200492
SEC: 7
# CompWise — Compensation Planning & Pay Equity

A full stack capstone starter for compensation review workflows. Built with Node.js, Express, and a lightweight browser UI. Data is stored locally in `data.json` and seeded on first run.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Run `npm start`.
4. Open http://localhost:3000.

## Included
- Dashboard with headcount, average salary, proposed spend, and budget utilization
- Employee directory with filters and employee records
- Compensation proposal submission and approve/reject workflow
- Salary band display and a pay equity review table
- REST API with JSON file persistence

## API
- `GET /api/dashboard`
- `GET /api/employees`
- `GET /api/bands`
- `GET /api/proposals`
- `POST /api/proposals` — `{ employeeId, proposedSalary, reason }`
- `PATCH /api/proposals/:id` — `{ status: "Approved" | "Rejected" }`

## Capstone extensions
Add authentication and role permissions, PostgreSQL, CSV import/export, configurable salary bands, audit history, and tests. This demo uses fictional sample data and its pay equity view is descriptive; it does not make employment decisions.
