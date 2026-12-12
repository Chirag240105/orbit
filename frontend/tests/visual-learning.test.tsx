import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { VisualLearningPage } from "../src/features/visual-learning/VisualLearningPage";

vi.mock("../src/features/visual-learning/SceneCanvas", () => ({
  SceneCanvas: ({ scene, onSelect }: { scene: { components: { id: string; label: string }[] }; onSelect: (id: string) => void }) => (
    <div aria-label="Interactive 3D cloud architecture">
      {scene.components.map((component) => (
        <button key={component.id} onClick={() => onSelect(component.id)}>{component.label}</button>
      ))}
    </div>
  ),
}));

vi.mock("../src/features/visual-learning/CameraPanel", () => ({ CameraPanel: () => <div /> }));

function renderStudio() {
  return render(<MemoryRouter><VisualLearningPage /></MemoryRouter>);
}

describe("Visual Learning Studio", () => {
  it("shows a node Inspector with its role and direct connections", () => {
    renderStudio();
    fireEvent.click(within(screen.getByLabelText("Interactive 3D cloud architecture")).getByRole("button", { name: "Users" }));

    expect(screen.getByRole("region", { name: "Inspector" })).toHaveTextContent("Request origin");
    expect(screen.getByRole("region", { name: "Inspector" })).toHaveTextContent("CDN / edge cache");
    expect(screen.getByRole("region", { name: "Inspector" })).toHaveTextContent("Browsers and phones");
  });

  it("compares two selected nodes and explains their data flow", () => {
    renderStudio();
    const canvas = within(screen.getByLabelText("Interactive 3D cloud architecture"));
    fireEvent.click(canvas.getByRole("button", { name: "Users" }));
    fireEvent.click(screen.getByRole("button", { name: "Add to compare" }));
    fireEvent.click(canvas.getByRole("button", { name: "CDN / edge cache" }));
    fireEvent.click(screen.getByRole("button", { name: "Add to compare" }));

    const compare = screen.getByRole("region", { name: "Compare / Explain" });
    expect(compare).toHaveTextContent("Users");
    expect(compare).toHaveTextContent("CDN / edge cache");
    expect(compare).toHaveTextContent("Users → CDN / edge cache");
  });

  it("limits the comparison to three nodes", () => {
    renderStudio();
    const canvas = within(screen.getByLabelText("Interactive 3D cloud architecture"));
    for (const label of ["Users", "CDN / edge cache", "Load balancer"]) {
      fireEvent.click(canvas.getByRole("button", { name: label }));
      fireEvent.click(screen.getByRole("button", { name: "Add to compare" }));
    }

    expect(screen.getByRole("region", { name: "Compare / Explain" })).toHaveTextContent("3/3 nodes");
    expect(screen.getByRole("button", { name: "Add to compare" })).toBeDisabled();
  });

  it("walks the request flow with arrow keys", () => {
    renderStudio();
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    const stepper = screen.getByRole("region", { name: "Request flow steps" });

    expect(stepper).toHaveTextContent("Step 1 of");
    expect(stepper).toHaveTextContent("Users");
    fireEvent.keyDown(stepper, { key: "ArrowRight" });
    expect(stepper).toHaveTextContent("Step 2 of");
    expect(stepper).toHaveTextContent("CDN / edge cache");
  });

  it("offers a keyboard-accessible diagram view without WebGL", () => {
    renderStudio();
    fireEvent.click(screen.getByRole("button", { name: "Use list view" }));
    expect(screen.getByRole("region", { name: "Architecture diagram" })).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole("region", { name: "Architecture diagram" })).getByRole("button", { name: /Primary database/ }));
    expect(screen.getByRole("region", { name: "Inspector" })).toHaveTextContent("Primary database");
  });
});
