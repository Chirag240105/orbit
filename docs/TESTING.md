# Testing

Run the backend checks from the repository root:

```bash
cd backend
pytest -q
ruff check app tests
pytest ../examples/example-skill -q
```
<<<<<<< HEAD

Run the frontend checks from the repository root:

```bash
cd frontend
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

Backend tests use an in-memory SQLite database, a mocked HTTP transport for the provider, and temporary folders. No real credentials or personal files are used. Frontend unit tests use Vitest and jsdom; the Playwright smoke tests start Vite and exercise the public landing, demo session, and Studio diagram.

Install the Playwright browser once before running the browser tests locally:

```bash
cd frontend
npx playwright install chromium
npm run test:e2e
```

The login flow in this checkout is a browser-only demo gate because the local API has no authentication. It is not a security boundary. The e2e test keeps the session open for 15 seconds to catch delayed navigation regressions. CI sets `ORBIT_DEMO_MODE=true` and does not need a model key.
=======
Backend tests use an in-memory SQLite database, a mocked HTTP transport for the provider, and temp folders. No real credentials or personal files are used. Frontend tests include scene-data integrity tests for all curated scenes.
>>>>>>> bf89046a12c9dc0b1bcd6809d32a60b527b6d772

## Manual smoke checklist (run before a demo)
- [ ] Backend starts; `/api/health` is `ok`; top bar shows the right provider state.
- [ ] Unconfigured: chat shows the setup banner and Send is disabled.
- [ ] With a real key: ask a question and get a validated answer (not labeled demo).
- [ ] Authorize `examples/example-project`; `.env` is not listed and not readable.
- [ ] Explain `app.py` with a hosted provider: consent dialog appears; the secret-looking token is redacted.
- [ ] Propose a change: nothing written. Approve with writes off: refused. Turn writes on, approve: written.
- [ ] Memory: add, edit, search, confirm a suggested one, delete one, delete all.
- [ ] Tasks: plan in chat, send to Tasks, approve, move to done.
- [ ] Visual Learning: scene loads, rotate/zoom/pan, select, isolate, reset, step mode; camera start shows indicator, stop turns it off; denying permission shows a clear message.
- [ ] Visual Learning — Amazon e-commerce scene: switch to the Amazon-like tab, open the system-design overview, select a component, verify structured content (APIs, data model, scaling, failure modes) appears.
- [ ] Visual Learning — pinch-to-grab: start camera, pinch and move your hand to rotate the scene; release to stop rotating.
- [ ] System-design chat: ask "Explain the system design of Amazon" — the system_design skill is selected and returns a structured answer with key points, risks, and follow-ups.
- [ ] Kill the backend: pages show "Backend not reachable".

The local CI and release-build workflows are described in [CI_CD.md](./CI_CD.md).
