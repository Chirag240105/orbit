# CI and release builds

## Continuous integration

`.github/workflows/ci.yml` runs for pushes and pull requests. Superseded runs for the same ref are cancelled. Permissions are limited to repository contents read access.

- Backend: Python 3.11 and 3.12, pip dependency cache, Ruff, and pytest.
- Frontend: Node 20 and 22, npm cache, typecheck, ESLint, Vitest, and production build.
- Browser smoke tests: Chromium + Playwright on Node 22. The job sets `ORBIT_DEMO_MODE=true`; it does not need provider credentials. Playwright reports and traces are uploaded if the job fails.

The Playwright smoke tests start the Vite frontend themselves. They verify the public page, demo-mode navigation, that the session remains active for at least 15 seconds, and a Visual Learning Studio diagram selection. They do not authenticate against or secure the local API.

## Release workflow

`.github/workflows/cd.yml` runs for `v*` tags or manual dispatch. It reruns the backend and frontend checks, builds the frontend assets and backend wheel, and uploads each as an artifact.

The final `Deploy placeholder (not configured)` job depends on both successful build-and-validation jobs and targets the GitHub `production` environment. No deployment command, host, or credentials are configured. Configure required reviewers and protection rules for that environment before adding a real deployment.

If a deployment is later added, configure only the settings it needs in the protected production environment. Depending on the selected provider and hosting environment, credentials may include `NEBIUS_API_KEY` or `NVIDIA_API_KEY`, `ORBIT_DATABASE_URL`, and a stable random `ORBIT_JWT_SECRET`; non-secret configuration may include `ORBIT_ALLOWED_ORIGINS`, provider URLs, and model IDs. Store credentials as environment secrets and non-secret settings as protected environment variables. Never put secret values in workflow YAML, committed files, artifacts, or frontend build variables. CI intentionally runs in demo mode and does not use real credentials.

## Local checks

See [TESTING.md](./TESTING.md) for the corresponding local commands and Playwright browser setup.
