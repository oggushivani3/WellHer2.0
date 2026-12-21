# WellHer

A personalised women's health and wellness platform containing three independent modules sharing a single website, authentication system, user profile, and MongoDB database.

## 1. Modules & Team Ownership

| Module | Developer | Branch | Primary Scope |
| :--- | :--- | :--- | :--- |
| **Common App & NutriTech** | Developer 1 | `feature/nutritech` | Shared UI, Auth, Dashboard, Food Diary, Nutrition Tracker, Life-stage Guide, AI Meal Assistant, AI Food Scanner, Meal Planner, History, Emoji Tracker, Streaks |
| **FemTech** | Developer 2 | `feature/femtech` | Women's reproductive and related health information (independent module) |
| **Mental Wellbeing** | Developer 3 | `feature/mental-wellbeing` | Mental wellness and emotional support (independent module) |

## 2. Technology Stack

- **Frontend:** Next.js `16` (App Router), React `19`, TypeScript, Tailwind CSS `4`
- **Backend:** Next.js Route Handlers (Node.js runtime where required)
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** Auth.js (Credentials provider, email/password, bcrypt hashing, secure sessions)
- **AI:** xAI Grok API (server-side only via `XAI_API_KEY`)
- **Testing:** Vitest, React Testing Library, Playwright, TypeScript checks, ESLint
- **Version Control:** Git + private GitHub repository (`WellHer`)

## 3. Project Folder Structure

```text
WellHer2.0/
├── .gitignore
├── README.md
└── frontend/
    ├── .env.example                 # Placeholder env variable template (safe to commit)
    ├── .gitignore
    ├── next.config.ts
    ├── package.json
    ├── tsconfig.json
    ├── public/
    └── src/
        ├── app/
        │   ├── page.tsx
        │   ├── layout.tsx
        │   ├── globals.css
        │   ├── login/
        │   ├── signup/
        │   ├── complete-profile/
        │   ├── dashboard/
        │   ├── nutritech/
        │   │   ├── diary/
        │   │   ├── tracker/
        │   │   ├── life-stage/
        │   │   ├── meal-planner/
        │   │   ├── ai-assistant/
        │   │   ├── food-scanner/
        │   │   └── history/
        │   ├── femtech/             # Developer 2 (see femtech/README.md)
        │   ├── mentalwellbeing/     # Developer 3 (see mentalwellbeing/README.md)
        │   └── api/
        │       ├── auth/
        │       ├── users/
        │       ├── nutritech/
        │       ├── femtech/
        │       └── mentalwellbeing/
        ├── components/
        │   ├── common/
        │   ├── nutritech/
        │   ├── femtech/
        │   └── mentalwellbeing/
        ├── lib/
        │   └── validations/
        ├── models/
        └── types/
```

## 4. Prerequisites & Local Installation

Required tools:
- **Node.js** (LTS / v20+ recommended)
- **npm**
- **Git**

Run the app locally:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Note: Keep your local folder name as-is (`WellHer2.0`). The remote GitHub repository can be named `WellHer`.

## 5. Environment Variables

Copy the template file and fill in your real credentials locally (starting in Phase 3):

```bash
cd frontend
copy .env.example .env.local   # Windows (Command Prompt / PowerShell: Copy-Item .env.example .env.local)
```

| Variable | Phase | Purpose | Secret? |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | Phase 3 | MongoDB Atlas connection string | **Yes** |
| `AUTH_SECRET` | Phase 5 | Auth.js session signing secret | **Yes** |
| `AUTH_URL` | Phase 5 | Base app URL (`http://localhost:3000` locally) | No |
| `XAI_API_KEY` | Phase 9 | xAI Grok API key (server-side only) | **Yes** |
| `XAI_MODEL` | Phase 9 | xAI Grok model identifier | No |
| `NEXT_PUBLIC_APP_URL` | Phase 4+ | Public base URL of the frontend | No |

> **Security rule:** Never commit `.env.local`, `.env`, API keys, or database passwords to GitHub. Never prefix secret keys with `NEXT_PUBLIC_`.

## 6. Git Branch Strategy

This repository uses five branches:

- `main` — Stable, tested, production-ready code only.
- `development` — Integration branch where completed features are merged and tested together.
- `feature/nutritech` — Developer 1 (common app + NutriTech).
- `feature/femtech` — Developer 2 (FemTech).
- `feature/mental-wellbeing` — Developer 3 (Mental Wellbeing).

### Branch Flow

1. Work only on your assigned `feature/*` branch.
2. Commit small, clear changes regularly (`git add .`, `git commit -m "feat(nutritech): ..."`).
3. Pull the latest `development` into your feature branch regularly to stay in sync.
4. Open a **Pull Request** from your feature branch into `development` (never push directly to `main`).
5. After team review and integration testing on `development`, open a Pull Request from `development` into `main`.

## 7. Private GitHub Repository Setup (Manual Step)

> **Important:** A remote GitHub repository is **not** created automatically. Follow these steps when you are ready to push to GitHub:

1. Sign in to [GitHub](https://github.com) and click **New repository**.
2. Set **Repository name** to `WellHer`.
3. Select **Private**.
4. Do **not** check "Add a README", ".gitignore", or "license" (you already have them locally).
5. Click **Create repository**.
6. Copy the repository URL GitHub shows (e.g. `https://github.com/<your-username>/WellHer.git`).
7. From the root folder (`WellHer2.0`), run:

   ```bash
   git remote add origin https://github.com/<your-username>/WellHer.git
   git push -u origin main
   git push -u origin development
   git push -u origin feature/nutritech
   git push -u origin feature/femtech
   git push -u origin feature/mental-wellbeing
   ```

8. In GitHub **Settings → Collaborators**, invite Developer 2 and Developer 3.
9. In GitHub **Settings → Branches**, protect `main` (and ideally `development`) so changes require Pull Requests and checks before merging.

## 8. Team Contribution Rules

- Do **not** edit another developer's module folder without agreement.
- Do **not** create duplicate user accounts, duplicate authentication, or separate MongoDB connections.
- Always derive the authenticated `userId` on the server from the Auth.js session — never trust a `userId` sent from the client.
- Keep route handlers thin; put reusable database/business logic inside services (`src/lib/`).
- Follow the standard API response shape:
  - Success: `{ "success": true, "data": {}, "message": "Operation completed" }`
  - Error: `{ "success": false, "message": "Something went wrong" }`
- Before opening a Pull Request, run from `frontend/`:
  ```bash
  npx tsc --noEmit
  npm run lint
  ```
  (Plus `npx vitest run`, `npx playwright test`, and `npm run build` as tests are added in later phases.)

## 9. Quality & Safety Notes

- Nutrition and AI features are informational and do **not** diagnose or treat medical conditions.
- Photo-based AI food scans produce **estimates** and always require user confirmation before saving.
- Life-stage selection never infers pregnancy or breastfeeding from age alone — users confirm those states explicitly.
- Weekly emoji indicators and streaks reflect **logging consistency**, not nutritional perfection or moral judgment.

## 10. Project Progress Checklist

- [x] **Phase 1:** Inspect directory, verify Node/npm/Git, confirm Next.js app, dependencies, lint/typecheck, and `http://localhost:3000`
- [x] **Phase 2:** Git setup, `.gitignore`, `.env.example`, branch strategy, team folder structure, and README
- [ ] **Phase 3:** MongoDB Atlas configuration, `.env.local`, Mongoose setup & connection test
- [ ] **Phase 4:** Shared design system, Home page, common navigation, and shared layout
- [ ] **Phase 5:** Auth.js signup, login, logout, password reset, protected pages, profile completion
- [ ] **Phase 6:** Dashboard with the 3 module cards and navigation
- [ ] **Phase 7:** NutriTech models, food diary APIs, nutrition tracker, water intake, tests
- [ ] **Phase 8:** Life-stage nutrition, smart meal planner, budget meal generator, substitutions
- [ ] **Phase 9:** Grok AI integration (Ask AI, Generate Meal Plan, Modify My Meal, AI Food Scanner)
- [ ] **Phase 10:** Nutrition history, charts, weekly emoji tracker, streaks
- [ ] **Phase 11:** FemTech & Mental Wellbeing integration contracts, shared auth & navigation checks
- [ ] **Phase 12:** Full test suite (Vitest, RTL, Playwright), security review, deployment prep, final README
"# WellHer2.0" 
