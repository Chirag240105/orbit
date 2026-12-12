# ORBIT — Your Personal AI Operating Layer

ORBIT is a local-first assistant for learning and working with your projects. It combines chat, reusable skills, approved memory, workspace tools, and an interactive Visual Learning Studio in one web app.

The app runs on your computer: a React + TypeScript frontend talks to a FastAPI backend, which stores data in SQLite. You can try the interface in demo mode without an AI-provider account or API key.

## What you can do

- **Chat and skills:** Ask questions and use reusable skills that return structured responses. Memory is saved only with your approval.
- **Visual Learning Studio:** Explore an interactive cloud-architecture scene, inspect nodes and connections, compare components, and step through a request flow. A diagram view is available if WebGL is unavailable.
- **Workspace intelligence:** Authorize a specific folder to inspect and search files. Proposed file changes require your approval before anything is written.

The workspace also includes projects, memory, skills, tasks, and settings screens.

## Try it locally

### Prerequisites

- Python 3.11 or newer
- Node.js 20 or newer, with npm
- Windows PowerShell, macOS Terminal, or a Linux shell

### 1. Configure demo mode

From the repository root, copy the example settings file:

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
notepad .env
```

**macOS / Linux**

```bash
cp .env.example .env
```

In `.env`, set `ORBIT_DEMO_MODE=true`. Leave `NEBIUS_API_KEY` blank. Demo mode returns clearly labeled sample responses and does not call an AI provider.

### 2. Start the backend

Open a terminal at the repository root.

**Windows PowerShell**

```powershell
Set-Location backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
.\.venv\Scripts\python.exe -m uvicorn app.main:app_factory --factory --reload --host 127.0.0.1 --port 8000
```

If you have Python 3.11 rather than 3.12, use `py -3.11` when creating the virtual environment.

**macOS / Linux**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app_factory --factory --reload --host 127.0.0.1 --port 8000
```

Keep this terminal open. The API is at <http://127.0.0.1:8000>; its interactive documentation is at <http://127.0.0.1:8000/api/docs>.

### 3. Start the frontend

Open a second terminal at the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open the local address printed by Vite (normally <http://localhost:5173>). Select **Get started** to enter the demo workspace. The frontend proxies API requests to the backend on port 8000.

To try workspace tools, authorize the included `examples/example-project` folder in Projects. Start with this sample rather than authorizing a broad location such as your home directory.

## Using a hosted AI provider (optional)

To use live model responses instead of demo replies, set `NEBIUS_API_KEY` in your local `.env` and set `ORBIT_DEMO_MODE=false`, then restart the backend. The configured Nebius model ID is an unverified default; see `.env.example` and `scripts/list_models.py` before relying on it.

When hosted inference is enabled, chat content and matching memories are sent to the configured provider. File excerpts are sent only when you select files and confirm the consent prompt; ORBIT redacts common secret patterns, but redaction is best-effort. Workspace indexing, permissions, and the SQLite database stay on your machine. Camera video stays in the browser.

**Never commit `.env` or share your API key.** Demo mode does not contact the model provider.

## Important limitations

- The login screen is a browser-only demo gate, not user authentication. The local API has no authentication and can be accessed directly; do not expose it to an untrusted network.
- ORBIT is single-user. Secret redaction is pattern-based and incomplete.
- Memory retrieval uses keywords, not embeddings. The model cannot invoke tools on its own.
- Live Nebius responses and the default model ID have not been verified against the provider. WebGL and camera behavior may vary by device.
- OpenCV/MediaPipe camera recognition, streaming, Docker, and desktop packaging are not implemented.

## Tests and development

Run backend checks from the repository root:

```bash
cd backend
pytest -q
ruff check app tests
```

Run frontend checks from the repository root:

```bash
cd frontend
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

Playwright smoke tests require a browser installation once:

```bash
cd frontend
npx playwright install chromium
npm run test:e2e
```

See [docs/TESTING.md](docs/TESTING.md) for test details, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the system design, and [docs/CI_CD.md](docs/CI_CD.md) for the local CI and release workflows. The current feature status and planned work are tracked in [TASKS.md](TASKS.md).
