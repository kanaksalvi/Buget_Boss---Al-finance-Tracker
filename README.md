# Budget Boss

A full-stack personal finance tracker for managing transactions, accounts, budgets, savings goals and debts, with a clean dashboard that shows where your money goes.

**Live demo:** https://buget-boss-al-finance-tracker.vercel.app/

## Features

- **Secure auth**: register and log in with JWT-based stateless authentication
- **Dashboard**: overview charts of income, spending and trends
- **Transactions**: add, edit and delete income and expenses, grouped by category
- **Accounts**: track balances across multiple accounts
- **Budgets**: set spending limits per category and period
- **Goals**: save towards targets and watch progress
- **Debts**: keep track of what you owe and what is owed to you
- **Default categories**: seeded automatically on first startup

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, Recharts |
| Backend | Spring Boot (Java), Spring Security, Spring Data JPA |
| Database | PostgreSQL |
| Auth | JWT |
| Deployment | Vercel (frontend), Railway (backend and database) |

## Project structure

```
budget-boss/
├── backend/    # Spring Boot REST API
└── frontend/   # Next.js app
```

## Getting started

### Prerequisites

- Java 17+
- Node.js 20+
- PostgreSQL 14+

### 1. Database

Create a local database named `budgetboss`:

```sql
CREATE DATABASE budgetboss;
```

### 2. Backend

```bash
cd backend
./mvnw spring-boot:run        # on Windows: .\mvnw spring-boot:run
```

The API runs on `http://localhost:8080`. Tables are created automatically on first run.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## Configuration

### Backend environment variables

| Variable | Purpose | Local default |
|---|---|---|
| `DB_URL` | JDBC connection string | `jdbc:postgresql://localhost:5432/budgetboss` |
| `DB_USERNAME` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | _empty_ |
| `JWT_SECRET` | Secret used to sign tokens. **Always set this in production.** | local dev value |
| `APP_CORS_ALLOWED_ORIGINS` | Comma-separated list of allowed frontend origins | `http://localhost:3000` |
| `PORT` | Server port | `8080` |

### Frontend environment variables

| Variable | Purpose | Local default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API | `http://localhost:8080` |

## Roadmap

- [ ] AI spending insights powered by the Claude API
- [ ] Shared expense groups and bill splitting
- [ ] Recurring bills and reminders
- [ ] CSV import and export

## Author

Built by [@kanaksalvi](https://github.com/kanaksalvi).
