# TODO - Clerk auth disabled for frontend UI dev

## Plan items
1. Introduce a feature flag for temporarily disabling Clerk initialization (based on missing/dummy key and/or env var).
2. Update `frontend/src/main.jsx`:
   - Remove hard blocking render when key is missing.
   - When Clerk is disabled, render `App` without `ClerkProvider`.
   - Provide a lightweight auth-context mock so UI components using `@clerk/clerk-react` can still render.
   - Do not delete ClerkProvider logic (keep it behind the flag).
3. Add mock/stub implementation:
   - Create `frontend/src/mocks/clerk.js` exporting `useUser`, `UserButton`, `SignInButton`, and other minimal APIs used by the app.
   - Ensure `App` pages can render and route protection doesn’t crash when auth is mocked.
4. Update components/pages that import from `@clerk/clerk-react` so they import from a local shim instead (no route/API/business logic changes):
   - `frontend/src/App.jsx`
   - `frontend/src/components/Navbar.jsx`
   - `frontend/src/components/WelcomeSection.jsx`
   - `frontend/src/pages/*` where `useUser`/`SignInButton`/`UserButton` are used.
5. Run frontend lint/build (if available) and ensure no Clerk runtime crashes occur when key is missing.

