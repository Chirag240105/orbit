# Testing

## Run locally

From the repository root, run the backend and frontend checks:

```powershell
cd backend
ruff check app tests
pytest -q

cd ..\frontend
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

The browser smoke tests use Playwright and start a local demo-mode backend and Vite server automatically:

```powershell
cd frontend
npx playwright install chromium
npm run test:e2e
```

Backend tests use in-memory SQLite, mocked provider requests, and temporary folders. Frontend unit tests cover auth/session initialization, the public landing page, Visual Learning inspection/comparison/step-through, and curated scene data. The auth regression test checks that saved sessions are validated before protected pages render.

The end-to-end checks cover the landing page, demo login staying authenticated for 15 seconds, and opening a Studio node's Inspector. They need no real API key. The local Playwright configuration starts the backend with `ORBIT_DEMO_MODE=true`, an in-memory SQLite database, and a test-only JWT secret.

CI is defined in `.github/workflows/ci.yml`. It runs backend checks on Python 3.11 and 3.12; frontend typecheck, lint, unit tests, and build on Node 20 and 22; and the Playwright smoke tests. CI demo mode does not require provider credentials.

## Manual smoke checklist (run before a demo)
- [ ] Backend starts; `/api/health` is `ok`; top bar shows the right provider state.
- [ ] Opening `/` while signed out shows the public landing page; `/login` offers account sign-in and demo access.
- [ ] A saved session is checked before the app shell appears; an expired token returns to sign-in, while an unreachable backend offers retry without clearing the session.
- [ ] Unconfigured: chat shows the setup banner and Send is disabled.
- [ ] With a real key: ask a question and get a validated answer (not labeled demo).
- [ ] Authorize `examples/example-project`; `.env` is not listed and not readable.
- [ ] Explain `app.py` with a hosted provider: consent dialog appears; the secret-looking token is redacted.
- [ ] Propose a change: nothing written. Approve with writes off: refused. Turn writes on, approve: written.
- [ ] Memory: add, edit, search, confirm a suggested one, delete one, delete all.
- [ ] Tasks: plan in chat, send to Tasks, approve, move to done.
- [ ] Visual Learning: scene loads, rotate/zoom/pan, select a node and verify its direct connections are highlighted; the Inspector shows role, explanation, and connections. Compare 2–3 nodes, step through the request flow with arrow keys, switch to list view, isolate, and reset. Camera start shows an indicator; denying permission shows a clear message.
- [ ] Visual Learning — Amazon e-commerce scene: switch to the Amazon-like tab, open the system-design overview, select a component, verify structured content (APIs, data model, scaling, failure modes) appears.
- [ ] Visual Learning — pinch-to-grab: start camera, pinch and move your hand to rotate the scene; release to stop rotating.
- [ ] System-design chat: ask "Explain the system design of Amazon" — the system_design skill is selected and returns a structured answer with key points, risks, and follow-ups.
- [ ] A11: A case-insensitive repository scan for removed provider names and key markers returns no matches; startup and a live chat work with only the NVIDIA API key configured.
- [ ] Kill the backend: pages show "Backend not reachable".
