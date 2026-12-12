import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { Badge, Button, EmptyState, PageHeader, Panel } from "../../components/ui";
import { CameraPanel } from "./CameraPanel";
import { SceneCanvas } from "./SceneCanvas";
import { connectionExplanation, neighborsOf, stepsOf, subjects, type Scene, type SceneComponent } from "./scenes";

function ArchitectureDiagram({ scene, selectedId, onSelect, onDragStart }: {
  scene: Scene;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDragStart: (event: DragEvent<HTMLButtonElement>, id: string) => void;
}) {
  const neighbors = selectedId ? neighborsOf(scene, selectedId) : new Set<string>();
  return (
    <section role="region" aria-label="Architecture diagram" className="flex h-full flex-col overflow-auto bg-bg p-4">
      <p className="mb-3 text-xs text-muted">Interactive text diagram · select a component or drag it to Compare / Explain.</p>
      <ul className="grid flex-1 content-center gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {scene.components.map((component) => (
          <li key={component.id}>
            <button
              draggable
              onDragStart={(event) => onDragStart(event, component.id)}
              onClick={() => onSelect(component.id)}
              aria-pressed={selectedId === component.id}
              data-connected={neighbors.has(component.id) || undefined}
              className={`w-full rounded-lg border p-3 text-left transition-colors ${selectedId === component.id ? "border-accent bg-accent/10" : neighbors.has(component.id) ? "border-ok/60 bg-ok/5" : "border-line bg-surface hover:border-muted"}`}
            >
              <span className="block text-xs text-muted">{component.role}</span>
              <span className="mt-1 block text-sm font-medium">{component.label}</span>
              <span className="mt-1 block text-xs text-muted">{component.summary}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-line pt-3 text-xs leading-5 text-muted">
        Request path: {scene.requestFlow.map((id) => scene.components.find((component) => component.id === id)?.label ?? id).join(" → ")}
      </p>
    </section>
  );
}

function Inspector({ scene, selected, compareIds, onAddToCompare }: {
  scene: Scene;
  selected: SceneComponent | undefined;
  compareIds: string[];
  onAddToCompare: (id: string) => void;
}) {
  if (!selected) {
    return <section role="region" aria-label="Inspector" className="rounded-lg border border-line bg-surface p-4"><h2 className="text-sm font-semibold">Inspector</h2><p className="mt-3 text-sm text-muted">Select a node in the scene or diagram to inspect its role, connections, and explanation.</p></section>;
  }
  const connections = scene.components.filter((component) =>
    component.id !== selected.id &&
    (selected.connectsTo.includes(component.id) || component.connectsTo.includes(selected.id)),
  );

  return (
    <section role="region" aria-label="Inspector" className="rounded-lg border border-line bg-surface">
      <header className="border-b border-line px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-accent">Inspector · {selected.role}</p>
        <h2 className="mt-1 text-base font-semibold">{selected.label}</h2>
      </header>
      <div className="space-y-4 p-4">
        <div><h3 className="text-xs font-semibold uppercase tracking-wide text-muted">What it does</h3><p className="mt-1 text-sm leading-6">{selected.summary}</p></div>
        <div><h3 className="text-xs font-semibold uppercase tracking-wide text-muted">How it works</h3><p className="mt-1 text-sm leading-6 text-muted">{selected.details}</p></div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Direct connections</h3>
          {connections.length ? <ul className="mt-2 space-y-1.5 text-sm">{connections.map((connection) => {
            const outgoing = selected.connectsTo.includes(connection.id);
            return <li key={connection.id} className="flex items-start gap-2"><span className="font-mono text-accent" aria-hidden="true">{outgoing ? "→" : "←"}</span><span>{connection.label}<span className="ml-1 text-xs text-muted">{outgoing ? "receives data from this node" : "sends data to this node"}</span></span></li>;
          })}</ul> : <p className="mt-1 text-sm text-muted">No direct connections are listed in this scene.</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={compareIds.includes(selected.id) || compareIds.length >= 3} onClick={() => onAddToCompare(selected.id)}>Add to compare</Button>
          <Link to="/chat" state={{ prompt: `In a three-tier cloud web app, explain the "${selected.label}" in simple terms, what it connects to, and what breaks if it fails.` }} className="inline-flex rounded-md px-3 py-1.5 text-sm font-medium text-muted hover:bg-raised hover:text-text">Ask ORBIT in chat</Link>
        </div>
      </div>
    </section>
  );
}

function CompareBox({ scene, compareIds, onRemove, onDrop }: {
  scene: Scene;
  compareIds: string[];
  onRemove: (id: string) => void;
  onDrop: (event: DragEvent<HTMLElement>) => void;
}) {
  const compared = compareIds.map((id) => scene.components.find((component) => component.id === id)).filter((component): component is SceneComponent => !!component);
  return (
    <section
      role="region"
      aria-label="Compare / Explain"
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      className="rounded-lg border border-line bg-surface"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div><h2 className="text-sm font-semibold">Compare / Explain</h2><p className="mt-1 text-xs text-muted">Pin or drag up to three nodes here.</p></div>
        <Badge>{compared.length}/3 nodes</Badge>
      </header>
      {compared.length === 0 ? <p className="p-4 text-sm text-muted">Select a node and choose “Add to compare,” or drag a node here.</p> : (
        <div className="space-y-4 p-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {compared.map((component) => (
              <article key={component.id} className="rounded-md border border-line bg-bg p-3">
                <div className="flex items-start justify-between gap-2"><h3 className="text-sm font-semibold">{component.label}</h3><button aria-label={`Remove ${component.label} from comparison`} onClick={() => onRemove(component.id)} className="rounded px-1 text-muted hover:text-danger">×</button></div>
                <p className="mt-2 text-xs font-medium text-accent">{component.role}</p>
                <p className="mt-2 text-sm leading-5">{component.summary}</p>
                <p className="mt-3 text-xs leading-5 text-muted"><b className="text-text">When to use:</b> {component.whenToUse}</p>
              </article>
            ))}
          </div>
          {compared.length > 1 && <div className="space-y-2 border-t border-line pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">How these parts relate</h3>
            {compared.slice(0, -1).map((component, index) => {
              const next = compared[index + 1];
              return <div key={`${component.id}-${next.id}`} className="rounded-md bg-bg p-3 text-sm">
                <p><span className="font-medium">Data flow:</span> {connectionExplanation(scene, component.id, next.id)}</p>
                <p className="mt-1 text-xs leading-5 text-muted"><span className="font-medium text-text">Difference:</span> {component.label} handles {component.role.toLowerCase()}; {next.label} handles {next.role.toLowerCase()}.</p>
              </div>;
            })}
          </div>}
        </div>
      )}
    </section>
  );
}

export function VisualLearningPage() {
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const [selected, setSelected] = useState<string | null>(null);
  const [isolated, setIsolated] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [learning, setLearning] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"3d" | "diagram">("3d");
  const [webglFailed, setWebglFailed] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const stepperRef = useRef<HTMLElement>(null);
  const subject = subjects.find((item) => item.id === subjectId)!;
  const scene = subject.scene;
  const steps = scene ? stepsOf(scene) : [];
  const selectedNode = scene?.components.find((component) => component.id === selected);
  const neighbors = scene && selected ? neighborsOf(scene, selected) : new Set<string>();

  useEffect(() => {
    if (learning !== null) stepperRef.current?.focus();
  }, [learning]);

  const pickSubject = (id: string) => {
    setSubjectId(id);
    setSelected(null);
    setIsolated(null);
    setLearning(null);
    setCompareIds([]);
    setReady(false);
    setWebglFailed(false);
    setViewMode("3d");
  };
  const chooseNode = (id: string) => { setSelected(id); setLearning(null); };
  const goStep = (index: number) => {
    const component = steps[index];
    if (!component) return;
    setLearning(index);
    setSelected(component.id);
    setIsolated(null);
  };
  const addToCompare = (id: string) => {
    setCompareIds((current) => current.includes(id) || current.length >= 3 ? current : [...current, id]);
  };
  const dropToCompare = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain");
    if (scene?.components.some((component) => component.id === id)) addToCompare(id);
  };
  const startDrag = (event: DragEvent<HTMLButtonElement>, id: string) => {
    event.dataTransfer.setData("text/plain", id);
    event.dataTransfer.effectAllowed = "copy";
  };
  const handleFlowKeys = (event: KeyboardEvent<HTMLElement>) => {
    if (learning === null) return;
    if (event.key === "ArrowRight" && learning < steps.length - 1) {
      event.preventDefault();
      goStep(learning + 1);
    } else if (event.key === "ArrowLeft" && learning > 0) {
      event.preventDefault();
      goStep(learning - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setLearning(null);
    }
  };

  const diagram = scene && <ArchitectureDiagram scene={scene} selectedId={selected} onSelect={chooseNode} onDragStart={startDrag} />;

  return (
    <div>
      <PageHeader title="Visual Learning Studio" description="Explore a curated 3D cloud architecture, inspect how its parts connect, and follow a request from the user to the data store." />
      <div className="mb-3 flex flex-wrap items-center gap-2" role="tablist" aria-label="Subjects">
        {subjects.map((item) => (
          <button key={item.id} role="tab" aria-selected={item.id === subjectId} onClick={() => pickSubject(item.id)} className={`rounded-md border px-3 py-1.5 text-sm ${item.id === subjectId ? "border-accent bg-accent/10" : "border-line hover:border-muted"}`}>
            {item.title} {!item.supported && <Badge>Planned</Badge>}
          </button>
        ))}
      </div>
      {!scene ? (
        <EmptyState title={`${subject.title} isn't supported yet`}>{subject.note} Add a scene in <code className="font-mono">features/visual-learning/scenes.ts</code>.</EmptyState>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Button onClick={() => setViewMode((mode) => mode === "3d" ? "diagram" : "3d")}>{viewMode === "3d" ? "Use list view" : "Try 3D view"}</Button>
            {viewMode === "3d" && <Button onClick={() => { setResetKey((key) => key + 1); setSelected(null); setIsolated(null); }}>Reset view</Button>}
            {isolated && <Button onClick={() => setIsolated(null)}>Show all parts</Button>}
            <span className="text-xs text-muted">{viewMode === "3d" ? "Drag to rotate · scroll to zoom · select a node to highlight its connections" : "Accessible diagram view · keyboard and touch friendly"}</span>
          </div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div>
              <div className={`relative min-h-[26rem] overflow-hidden rounded-lg border border-line md:min-h-[32rem] ${viewMode === "3d" ? "h-[32rem]" : "h-[32rem]"}`}>
                {viewMode === "3d" ? <>
                  {!ready && !webglFailed && <div className="absolute inset-0 z-10 flex items-center justify-center bg-bg text-sm text-muted">Loading 3D scene…</div>}
                  <SceneCanvas
                    scene={scene}
                    selectedId={selected}
                    isolatedId={isolated}
                    resetKey={resetKey}
                    onSelect={chooseNode}
                    onReady={() => setReady(true)}
                    onError={() => { setWebglFailed(true); setReady(true); }}
                    fallback={<div className="flex h-full flex-col"><p role="alert" className="border-b border-warn/30 bg-warn/10 p-3 text-sm">WebGL is unavailable. Use this accessible architecture diagram and the Inspector instead.</p>{diagram}</div>}
                  />
                </> : diagram}
              </div>
              <p className="mt-2 text-xs text-muted">{scene.description} This is a hand-built learning scene, not a reconstruction from a camera.</p>
            </div>
            <div className="space-y-4">
              <Inspector scene={scene} selected={selectedNode} compareIds={compareIds} onAddToCompare={addToCompare} />
              <section
                role="region"
                aria-label="Request flow steps"
                ref={stepperRef}
                tabIndex={learning === null ? -1 : 0}
                onKeyDown={handleFlowKeys}
                aria-live="polite"
                className="rounded-lg border border-line bg-surface"
              >
                <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
                  <h2 className="text-sm font-semibold">Explain the whole system</h2>
                  {learning === null ? <Button variant="primary" onClick={() => goStep(0)}>Start</Button> : <Button variant="ghost" onClick={() => setLearning(null)}>Exit</Button>}
                </header>
                <div className="p-4">
                  {learning === null ? <p className="text-sm text-muted">Follow a typical request through the system. While focused here, use the left and right arrow keys to move between steps; Escape exits.</p> : (
                    <>
                      <p className="text-xs text-muted">Step {learning + 1} of {steps.length}</p>
                      <p className="mt-1 text-sm font-semibold">{steps[learning].label}</p>
                      <p className="mt-2 text-sm leading-5 text-muted">{steps[learning].details}</p>
                      <div className="mt-3 flex gap-2">
                        <Button disabled={learning === 0} onClick={() => goStep(learning - 1)}>Back</Button>
                        <Button variant="primary" disabled={learning === steps.length - 1} onClick={() => goStep(learning + 1)}>Next</Button>
                      </div>
                    </>
                  )}
                </div>
              </section>
              <CompareBox scene={scene} compareIds={compareIds} onRemove={(id) => setCompareIds((current) => current.filter((item) => item !== id))} onDrop={dropToCompare} />
              <Panel title="Parts">
                <ul className="space-y-1">{scene.components.map((component) => (
                  <li key={component.id}>
                    <button
                      draggable
                      onDragStart={(event) => startDrag(event, component.id)}
                      onClick={() => chooseNode(component.id)}
                      aria-pressed={selected === component.id}
                      data-connected={neighbors.has(component.id) || undefined}
                      className={`w-full rounded px-2 py-1.5 text-left text-sm hover:bg-raised ${selected === component.id ? "bg-accent/10 text-accent" : neighbors.has(component.id) ? "bg-ok/5" : ""}`}
                    >
                      <span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: component.color }} />{component.label}
                      <span className="ml-2 text-xs text-muted">{component.role}</span>
                    </button>
                  </li>
                ))}</ul>
              </Panel>
              <Panel title="Camera (optional)"><CameraPanel /></Panel>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
