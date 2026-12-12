import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider, DEMO_SESSION_STORAGE_KEY, RequireDemoSession } from "../src/app/AuthContext";
import { LandingPage } from "../src/features/home/LandingPage";
import { LoginPage } from "../src/features/home/LoginPage";
import { request } from "../src/lib/api";

function Backend401Probe() {
  useEffect(() => { void request("GET", "/health").catch(() => undefined); }, []);
  return null;
}

function renderRoutes(initialPath: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/home" element={<RequireDemoSession><Backend401Probe /><p>Protected workspace</p></RequireDemoSession>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("demo session routing", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("keeps protected content hidden until the stored session is resolved", async () => {
    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify({ expiresAt: Date.now() + 60_000 }));
    renderRoutes("/home");

    expect(screen.getByRole("status")).toHaveTextContent("Checking your session");
    expect(screen.queryByText("Protected workspace")).not.toBeInTheDocument();
    expect(await screen.findByText("Protected workspace")).toBeInTheDocument();
  });

  it("routes an existing demo session from the landing page to the workspace", async () => {
    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify({ expiresAt: Date.now() + 60_000 }));
    renderRoutes("/");

    expect(await screen.findByText("Protected workspace")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Your Personal AI Operating Layer" })).not.toBeInTheDocument();
  });

  it("sends an expired session to login with a clear message", async () => {
    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify({ expiresAt: Date.now() - 1 }));
    renderRoutes("/home");

    expect(await screen.findByRole("heading", { name: "Continue to ORBIT" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("demo session expired");
    expect(screen.queryByText("Protected workspace")).not.toBeInTheDocument();
  });

  it("clears a malformed stored session without exposing protected content", async () => {
    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, "{not-json");
    renderRoutes("/home");

    expect(await screen.findByRole("alert")).toHaveTextContent("saved demo session was invalid");
    expect(localStorage.getItem(DEMO_SESSION_STORAGE_KEY)).toBeNull();
    expect(screen.queryByText("Protected workspace")).not.toBeInTheDocument();
  });

  it("enters demo mode from the public landing page", async () => {
    renderRoutes("/");
    fireEvent.click((await screen.findAllByRole("link", { name: "Get started" }))[0]);
    fireEvent.click(await screen.findByRole("button", { name: "Continue in demo mode" }));

    expect(await screen.findByText("Protected workspace")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(DEMO_SESSION_STORAGE_KEY) ?? "{}").expiresAt).toBeGreaterThan(Date.now());
  });

  it("does not leave an active session when an API request returns 401", async () => {
    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify({ expiresAt: Date.now() + 60_000 }));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: { code: "authentication_required", message: "Unauthorized" } }),
    }));
    renderRoutes("/home");

    expect(await screen.findByText("Protected workspace")).toBeInTheDocument();
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/health", expect.any(Object)));
    expect(screen.getByText("Protected workspace")).toBeInTheDocument();
  });
});

describe("public landing page", () => {
  beforeEach(() => localStorage.clear());

  it("describes the three capabilities and privacy boundaries with login actions", async () => {
    renderRoutes("/");

    expect(await screen.findByRole("heading", { name: "Your Personal AI Operating Layer" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Chat & skills" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Visual Learning Studio" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Workspace intelligence" })).toBeInTheDocument();
    expect(screen.getByText(/approved memories only/i)).toBeInTheDocument();
    expect(screen.getByText(/authorized folders only/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Log in" }).every((link) => link.getAttribute("href") === "/login")).toBe(true);
    expect(screen.getByRole("img", { name: /three-tier cloud architecture preview/i })).toBeInTheDocument();
  });
});
