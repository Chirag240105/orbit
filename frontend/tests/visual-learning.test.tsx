import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { VisualLearningPage } from "../src/vision/VisualLearningPage";

vi.mock("../src/vision/SceneCanvas", () => ({
  SceneCanvas: ({ scene, onSelect }: { scene: { components: { id: string; label: string }[] }; onSelect: (id: string) => void }) => (
    <div aria-label="Interactive 3D cloud architecture">
      {scene.components.map((component) => (
        <button key={component.id} onClick={() => onSelect(component.id)}>{component.label}</button>
      ))}
    </div>
  ),
}));

vi.mock("../src/vision/CameraPanel", () => ({
  GestureGuide: () => null,
  HandPreview: () => null,
  useHandTracking: () => ({ state: "idle", start: vi.fn(), stop: vi.fn() }),
}));

function renderStudio() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><VisualLearningPage /></MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("Visual Learning Studio", () => {
  it("shows a node Inspector with its role and direct connections", () => {
    renderStudio();
    fireEvent.click(within(screen.getByLabelText("Interactive 3D cloud architecture")).getByRole("button", { name: "Chat user" }));

    expect(screen.getByRole("region", { name: "Inspector" })).toHaveTextContent("A person types a prompt");
    expect(screen.getByRole("region", { name: "Inspector" })).toHaveTextContent("Chat app");
  });

  it("compares pinned nodes and explains their directed data flow", () => {
    renderStudio();
    const canvas = within(screen.getByLabelText("Interactive 3D cloud architecture"));
    fireEvent.click(canvas.getByRole("button", { name: "Chat user" }));
    fireEvent.click(screen.getByRole("button", { name: "Add to compare" }));
    fireEvent.click(canvas.getByRole("button", { name: "Chat app" }));
    fireEvent.click(screen.getByRole("button", { name: "Add to compare" }));

    const compare = screen.getByRole("region", { name: "Compare / Explain" });
    expect(compare).toHaveTextContent("Chat user");
    expect(compare).toHaveTextContent("Chat app");
    expect(compare).toHaveTextContent("Data flow: Chat user → Chat app");
  });

  it("limits the comparison to three nodes", () => {
    renderStudio();
    const canvas = within(screen.getByLabelText("Interactive 3D cloud architecture"));
    for (const label of ["Chat user", "Chat app", "CDN / Edge"]) {
      fireEvent.click(canvas.getByRole("button", { name: label }));
      fireEvent.click(screen.getByRole("button", { name: "Add to compare" }));
    }

    expect(screen.getByRole("region", { name: "Compare / Explain" })).toHaveTextContent("3/3 nodes");
    expect(screen.getByRole("button", { name: "Added to compare" })).toBeDisabled();
  });

  it("steps through the request flow with arrow keys", () => {
    renderStudio();
    fireEvent.click(screen.getAllByRole("button", { name: "Explain the whole system" })[0]);
    const stepper = screen.getByRole("region", { name: "Request flow steps" });

    expect(stepper).toHaveTextContent("Step 1 of");
    expect(stepper).toHaveTextContent("Chat user");
    fireEvent.keyDown(stepper, { key: "ArrowRight" });
    expect(stepper).toHaveTextContent("Step 2 of");
    expect(stepper).toHaveTextContent("Chat app");
    fireEvent.keyDown(stepper, { key: "ArrowLeft" });
    expect(stepper).toHaveTextContent("Step 1 of");
  });

  it("offers a keyboard-accessible diagram view without WebGL", () => {
    renderStudio();
    fireEvent.click(screen.getByRole("button", { name: "Use list view" }));
    const diagram = screen.getByRole("region", { name: "Architecture diagram" });
    fireEvent.click(within(diagram).getByRole("button", { name: /Chat user/ }));
    expect(screen.getByRole("region", { name: "Inspector" })).toHaveTextContent("Chat user");
  });
});
