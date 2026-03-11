# Frontend — Angular 20

## Setup

```bash
nvm use 22
npm install
npm start          # Dev server at http://localhost:4200
```

The dev server proxies `/api` and `/ws` to `http://localhost:8080` (see `proxy.conf.json`).

## Build

```bash
npx ng build       # Production build → dist/
```

## Tests

```bash
npx ng test        # Karma/Jasmine unit tests
```

## Project Structure

```
src/app/
├── core/
│   ├── guards/         # authGuard (functional CanActivateFn)
│   ├── interceptors/   # JWT Bearer token interceptor
│   └── services/       # auth, project, issue, comment, user, websocket
├── features/
│   ├── auth/           # login, signup components
│   ├── issues/         # issue-list (filtered/sorted/searched), issue-detail (edit, comments, activity)
│   └── projects/       # project-list, project-detail
├── app.ts              # Root component with navbar
├── app.routes.ts       # Lazy-loaded routes with auth guards
└── app.config.ts       # Providers (HttpClient, router, interceptors)
```

## Key Patterns

- **Standalone components** — no NgModules
- **Signals** for reactive auth state (`AuthService.currentUser`, `isLoggedIn`)
- **Functional guards and interceptors**
- **WebSocket** via `@stomp/stompjs` for real-time issue/comment updates
