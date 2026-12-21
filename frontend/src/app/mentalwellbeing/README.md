# Mental Wellbeing Module (Owner: Developer 3)

This folder is reserved for **Developer 3** working on the `feature/mental-wellbeing` branch.

## Integration Contract (Phase 11)

- Use the shared **MongoDB connection** (`@/lib/mongodb`) — do not create a second database client.
- Use the shared **Auth.js session** (`@/lib/auth`) — do not create a duplicate auth system or user collection.
- Always derive `userId` from the authenticated server session, never from request body/query params.
- Return standard JSON envelopes from API routes under `src/app/api/mentalwellbeing/`:
  - Success: `{ "success": true, "data": {}, "message": "Operation completed" }`
  - Error: `{ "success": false, "message": "Something went wrong" }`
- Keep Mental Wellbeing UI components inside `src/components/mentalwellbeing/` and pages inside `src/app/mentalwellbeing/`.
- Keep Mental Wellbeing Mongoose models and types isolated in their own files (e.g. `src/models/mentalWellbeing*` or `src/types/mentalWellbeing.ts`) to avoid merge conflicts with NutriTech and FemTech.
- Reuse the shared WellHer design tokens, Navbar, Footer, and Sidebar from `src/components/common/`.
