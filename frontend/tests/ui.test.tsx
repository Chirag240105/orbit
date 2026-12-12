import { fireEvent, render, screen } from "@testing-library/react";
import { Button, EmptyState, ErrorState } from "../src/components/ui";
import { ApiError, request, saveAuthToken } from "../src/lib/api";
import { kb, timeAgo } from "../src/lib/format";
<<<<<<< HEAD
import { connectionExplanation, neighborsOf, stepsOf, subjects, threeTierScene } from "../src/features/visual-learning/scenes";
=======
import { stepsOf, subjects, threeTierScene } from "../src/vision/scenes";
>>>>>>> bf89046a12c9dc0b1bcd6809d32a60b527b6d772

describe("ui primitives", () => {
  it("Button fires onClick and respects disabled", () => {
    const fn = vi.fn();
    const { rerender } = render(<Button onClick={fn}>Go</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(fn).toHaveBeenCalledTimes(1);
    rerender(<Button disabled onClick={fn}>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).toBeDisabled();
  });
  it("EmptyState renders title and hint", () => {
    render(<EmptyState title="Nothing yet">Add one.</EmptyState>);
    expect(screen.getByText("Nothing yet")).toBeInTheDocument();
  });
  it("ErrorState explains an unreachable backend", () => {
    render(<ErrorState error={new ApiError("backend_unreachable", "Can't reach it", 0)} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Backend not reachable");
  });
});

describe("api client", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("sends the signed-in bearer token to the API", async () => {
    saveAuthToken("test-jwt");
    const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] });
    vi.stubGlobal("fetch", fetcher);
    await request("GET", "/tasks");
    expect(fetcher.mock.calls[0][1].headers.Authorization).toBe("Bearer test-jwt");
    saveAuthToken(null);
  });
  it("maps backend error envelopes to ApiError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 409, json: async () => ({ error: { code: "consent_required", message: "Confirm", details: { chars: 5 } } }) }));
    await expect(request("POST", "/chat", {})).rejects.toMatchObject({ code: "consent_required", status: 409, details: { chars: 5 } });
  });
  it("reports an unreachable backend", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fail")));
    await expect(request("GET", "/health")).rejects.toMatchObject({ code: "backend_unreachable" });
  });
  it("returns undefined for 204", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 204 }));
    await expect(request("DELETE", "/memories")).resolves.toBeUndefined();
  });
});

describe("format helpers", () => {
  it("formats relative time and sizes", () => {
    expect(timeAgo(new Date(Date.now() - 5 * 60000).toISOString())).toBe("5 min ago");
    expect(kb(2500)).toBe("2.5 KB");
  });
});

describe("curated scene data", () => {
  it("has unique ids, valid connections, and explanations for every component", () => {
    const ids = new Set(threeTierScene.components.map((c) => c.id));
    expect(ids.size).toBe(threeTierScene.components.length);
    for (const c of threeTierScene.components) {
      expect(c.summary.length).toBeGreaterThan(10);
      expect(c.details.length).toBeGreaterThan(40);
      c.connectsTo.forEach((t) => expect(ids.has(t)).toBe(true));
    }
  });
  it("orders learning steps uniquely", () => {
    const steps = stepsOf(threeTierScene).map((c) => c.step);
    expect(new Set(steps).size).toBe(steps.length);
  });
<<<<<<< HEAD
  it("keeps the request path and connection explanations grounded in typed scene data", () => {
    const ids = new Set(threeTierScene.components.map((component) => component.id));
    expect(threeTierScene.requestFlow.every((id) => ids.has(id))).toBe(true);
    expect(neighborsOf(threeTierScene, "users").has("cdn")).toBe(true);
    expect(connectionExplanation(threeTierScene, "users", "db")).toBe("Users → CDN / edge cache → Load balancer → App server A → Primary database");
    expect(connectionExplanation(threeTierScene, "cdn", "users")).toContain("(flow is opposite the comparison order)");
  });
  it("marks unsupported subjects explicitly", () => {
    expect(subjects.some((s) => !s.supported && !s.scene)).toBe(true);
=======
  it("gives every built-in subject a scene", () => {
    expect(subjects.length).toBeGreaterThan(0);
    expect(subjects.every((s) => s.supported && s.scene)).toBe(true);
>>>>>>> bf89046a12c9dc0b1bcd6809d32a60b527b6d772
  });
});
