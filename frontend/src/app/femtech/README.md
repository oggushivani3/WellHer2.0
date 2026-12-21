# FemTech Module (Owner: Developer 2)

This folder is reserved for **Developer 2** working on the `feature/femtech` branch.

## Integration Contract (Phase 11)

- Use the shared **MongoDB connection** (`@/lib/mongodb`) — do not create a second database client.
- Use the shared **Auth.js session** (`@/lib/auth`) — do not create a duplicate auth system or user collection.
- Always derive `userId` from the authenticated server session, never from request body/query params.
- Return standard JSON envelopes from API routes under `src/app/api/femtech/`:
  - Success: `{ "success": true, "data": {}, "message": "Operation completed" }`
  - Error: `{ "success": false, "message": "Something went wrong" }`
- Keep FemTech UI components inside `src/components/femtech/` and pages inside `src/app/femtech/`.
- Keep FemTech Mongoose models and types isolated in their own files (e.g. `src/models/femtech*` or `src/types/femtech.ts`) to avoid merge conflicts with NutriTech and Mental Wellbeing.
- Reuse the shared WellHer design tokens, Navbar, Footer, and Sidebar from `src/components/common/`.
