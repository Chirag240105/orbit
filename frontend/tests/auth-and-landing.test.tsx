import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { WorkspaceProvider } from "../src/app/WorkspaceContext";
import { Shell } from "../src/app/Shell";
import { LandingPage } from "../src/features/home/LandingPage";
import { saveAuthToken } from "../src/lib/api";

const jsonResponse = (status: number, data: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
}) as Response;

function installFetch(authMe: () => Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn((input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/auth/me")) return authMe();
    if (url.endsWith("/workspaces")) return Promise.resolve(jsonResponse(200, []));
    if (url.endsWith("/health")) return Promise.resolve(jsonResponse(200, { provider: { is_demo: true, configured: false, model: "demo" } }));
    return Promise.resolve(jsonResponse(200, {}));
  }));
}

function renderRoutes(initialPath: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <WorkspaceProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Shell />} />
            <Route path="/register" element={<Shell />} />
            <Route element={<Shell />}>
              <Route path="/home" element={<p>Protected workspace</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </WorkspaceProvider>
    </QueryClientProvider>,
  );
}

describe("session validation and public landing", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("does not render protected content before a saved token is validated", async () => {
    saveAuthToken("valid-token");
    let resolveSession!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => { resolveSession = resolve; });
    installFetch(() => pending);

    renderRoutes("/home");

    expect(screen.getByRole("status")).toHaveTextContent("Checking your session");
    expect(screen.queryByText("Protected workspace")).not.toBeInTheDocument();
    await act(async () => resolveSession(jsonResponse(200, { id: 1, email: "reader@example.test" })));
    expect(await screen.findByText("Protected workspace")).toBeInTheDocument();
  });

  it("clears an invalid saved token without showing protected content", async () => {
    saveAuthToken("expired-token");
    installFetch(() => Promise.resolve(jsonResponse(401, { error: { code: "invalid_token", message: "Expired" } })));

    renderRoutes("/");

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(localStorage.getItem("orbit.accessToken")).toBeNull();
    expect(screen.queryByText("Protected workspace")).not.toBeInTheDocument();
  });

  it("keeps the saved token and shows a retry message when the backend is unreachable", async () => {
    saveAuthToken("saved-token");
    installFetch(() => Promise.reject(new TypeError("offline")));

    renderRoutes("/home");

    expect(await screen.findByRole("heading", { name: "Can't verify your session" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(localStorage.getItem("orbit.accessToken")).toBe("saved-token");
    expect(screen.queryByText("Protected workspace")).not.toBeInTheDocument();
  });

  it("shows a public landing page and routes get-started to registration", () => {
    installFetch(() => Promise.resolve(jsonResponse(200, {})));
    renderRoutes("/");

    expect(screen.getByRole("heading", { name: "Your Personal AI Operating Layer" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Chat & skills" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Visual Learning Studio" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Workspace intelligence" })).toBeInTheDocument();
    expect(screen.getByText(/approved memories only/i)).toBeInTheDocument();
    expect(screen.getByText(/authorized folders only/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Get started" }).every((link) => link.getAttribute("href") === "/register")).toBe(true);
    expect(screen.getByRole("img", { name: /three-tier cloud architecture preview/i })).toBeInTheDocument();
  });
});
