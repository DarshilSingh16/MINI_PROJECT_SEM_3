# SpendWise – AI-Powered Personal Finance & Expense Tracker

SpendWise is an intelligent, full-stack personal financial assistant designed to help users track expenses, understand spending patterns, automate budget allocation, and make data-driven financial decisions.

---

## 🚀 Features

- **Personalized Financial Dashboard:** Real-time summary cards for Total Balance, Income, Expenses, Savings, and Savings Rate.
- **Interactive Visualizations:** Income vs. Expense comparison, spending trends over time, and category-wise donut breakdown (powered by Recharts).
- **Expense & Income Management:** Complete CRUD system with auto-categorization based on descriptions (e.g. Swiggy, Uber, Netflix, Salary), quick custom category creation, payment method tagging (UPI, Cash, Cards, Bank Transfer), search, filtering, and CSV export.
- **Dedicated Dual-Mode Income Interface:** Separate workflow for **Monthly Regular Salary** (with recurring baseline persistence) versus **Extra & Variable Income** (freelance gigs, bonuses, dividends, cashbacks, gifts, side business).
- **Set Budget & Savings Target:** Dynamic budget allocation, editable monthly category spending limits, customizable savings amount, and user-level default monthly savings target.
- **Overspending Detection & Alerts:** Real-time overspending evaluation comparing live expenses against category limits, with visual alert banners and in-app warning notifications (thresholds at 80% and >100%).
- **AI Financial Assistant:** Chat-style financial advisor that analyzes user spending records to offer actionable tips, identify savings opportunities, and answer queries.
- **AI Budget Maker:** Automatically generates category spending caps based on past spending patterns and target monthly savings.
- **Savings Goals:** Set milestone targets (Emergency Fund, Laptop, College Fees, etc.) with completion percentages and monthly required contribution estimates.
- **Financial Learning Hub:** AI-curated financial articles from reliable sources (Zerodha Varsity, Investopedia) with bookmarking and progress tracking.
- **Notifications & Alerts:** In-app threshold warnings, overspending alerts, and milestone updates.
- **Security & User Isolation:** Full JWT authentication (access & refresh tokens) with individual user data scoping.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 18 with Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 (Emerald Green `#10B981`, Dark Navy `#0F172A`, Slate `#334155`)
- **Components:** Shadcn / UI (Button, Card, Input, Label, Dialog)
- **Charts:** Recharts
- **Icons:** Lucide React
- **API Client:** Axios with JWT auto-attachment & refresh interceptors

### Backend
- **Framework:** Python 3 + Django 4.2 + Django REST Framework (DRF)
- **Authentication:** `djangorestframework-simplejwt`
- **Database:** SQLite (default for development) / PostgreSQL compatible
- **AI Integration:** OpenAI API (`gpt-4o-mini`) with analytical fallback engine

---

## 🏃 Quick Start Guide

### 🌟 Single-Server Mode (Recommended)
You only need to run **one server**! Django serves both the backend API and the compiled React frontend Single Page Application at `http://127.0.0.1:8000/`.

```bash
# From the root directory:
npm start

# Or directly using Python:
cd SpendWise/backend
python3 manage.py runserver 127.0.0.1:8000
```
Then visit **http://127.0.0.1:8000/** in your browser.

---

### Alternative: Dual-Server Development Mode (Optional)
If you want hot-reloading while editing frontend React components:

**Terminal 1 (Backend API):**
```bash
cd SpendWise/backend
python3 manage.py runserver
```

**Terminal 2 (Frontend Vite Dev Server):**
```bash
cd SpendWise/frontend
npm run dev
```

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register/` | Register new user |
| `POST` | `/api/auth/login/` | Obtain JWT tokens |
| `POST` | `/api/token/refresh/` | Refresh access token |
| `GET/PUT` | `/api/auth/profile/` | Manage user profile |
| `GET` | `/api/analytics/dashboard/` | Full dashboard summary stats & chart data |
| `GET/POST` | `/api/transactions/` | List and create transactions |
| `DELETE` | `/api/transactions/<id>/` | Delete transaction |
| `GET` | `/api/transactions/export-csv/` | Download CSV of transactions |
| `GET/POST` | `/api/categories/` | User categories |
| `GET/POST` | `/api/budgets/` | Monthly budgets and category limits |
| `POST` | `/api/ai/budget/` | AI-generated category budget limits |
| `POST` | `/api/ai/chat/` | Financial assistant conversational queries |
| `POST` | `/api/ai/insights/` | Generate fresh financial insights |
| `GET/POST` | `/api/savings-goals/` | Savings goals tracking |
| `GET` | `/api/articles/` | Curated financial learning articles |
| `GET/POST` | `/api/saved-articles/` | Bookmarked/completed articles |
| `GET/PATCH` | `/api/notifications/` | View and mark notifications as read |

---

## 🛡️ Resolved Issues Log

1. **Backend Signal Import Error:** Fixed `cannot import name 'Category' from 'users.models'` in `users/signals.py` by referencing `api.models.Category`.
2. **SimpleJWT URL Configuration:** Fixed missing `rest_framework_simplejwt.urls` by explicitly registering `TokenObtainPairView` and `TokenRefreshView`.
3. **Missing Registration & Profile Views:** Added `UserRegistrationSerializer`, `RegisterView`, and `ProfileView` to support sign-up and profile management.
4. **Vite TypeScript & Path Alias Configuration:** Added `@` path alias in `vite.config.ts` (`import.meta.dirname`) and `tsconfig.json`.
5. **Tailwind v4 Integration:** Configured `@tailwindcss/vite` plugin and updated `index.css` to use `@import "tailwindcss";`, resolving invalid `@tailwind` and unknown class (`text-text` → `text-foreground`) errors.
6. **AI Assistant Fallback Engine:** Added resilient fallback logic in `api/services/ai.py` so the financial assistant and budget maker work gracefully even without an active paid `OPENAI_API_KEY`.
7. **Complete Component Integration:** Built and connected all 10 application screens: Dashboard, Transactions, Budget Planner, AI Assistant, Savings Goals, Analytics, Learning Hub, Notifications, Profile, Login & Register.
