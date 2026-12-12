import { Link, Navigate } from "react-router-dom";
import { SessionLoading, useDemoSession } from "../../app/AuthContext";

const capabilities = [
  {
    number: "01",
    title: "Chat & skills",
    description: "Ask questions, summarize, plan, and explain with reusable skills. Demo replies are clearly labeled.",
    symbol: "↗",
  },
  {
    number: "02",
    title: "Visual Learning Studio",
    description: "Explore a curated cloud architecture, inspect its parts, and follow a request through the system.",
    symbol: "◈",
  },
  {
    number: "03",
    title: "Workspace intelligence",
    description: "Authorize a project folder to search and explain its files. Changes stay proposals until you approve them.",
    symbol: "⌘",
  },
];

export function LandingPage() {
  const { status, notice } = useDemoSession();
  if (status === "loading") return <SessionLoading />;
  if (status === "authenticated") return <Navigate to="/home" replace />;

  return (
    <div className="min-h-screen overflow-hidden bg-bg">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="flex items-center gap-3 rounded-sm" aria-label="ORBIT home">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-accent/40 bg-accent/10 text-lg text-accent">◉</span>
          <span><span className="block text-sm font-bold tracking-[0.18em]">ORBIT</span><span className="block text-[10px] tracking-wide text-muted">PERSONAL AI OPERATING LAYER</span></span>
        </Link>
        <nav aria-label="Account" className="flex items-center gap-3">
          <Link to="/login" className="rounded-md px-3 py-2 text-sm text-muted hover:text-text">Log in</Link>
          <Link to="/login" state={{ intent: "get-started" }} className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent">Get started <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <main id="main-content">
        {notice && <p role="alert" className="mx-auto max-w-7xl px-5 pt-4 text-sm text-warn sm:px-8">{notice}</p>}
        <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pb-28 lg:pt-20">
          <div className="absolute -left-48 top-0 -z-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
          <div className="relative z-10">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full bg-ok" /> A workspace you stay in control of</p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">Your Personal AI <span className="text-accent">Operating Layer</span></h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">Think with project context, build useful habits, and understand how systems fit together — with clear boundaries around what ORBIT can access.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" state={{ intent: "get-started" }} className="rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-bg shadow-lg shadow-accent/10 transition-colors hover:brightness-110">Get started <span aria-hidden="true">→</span></Link>
              <Link to="/login" className="rounded-lg border border-line bg-surface px-5 py-3 text-sm font-semibold hover:border-muted">Log in</Link>
            </div>
            <p className="mt-4 max-w-md text-xs leading-5 text-muted">No account service is configured in this local build. Continue in demo mode to explore the interface; this local gate is not account authentication.</p>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2rem] border border-accent/10" aria-hidden="true" />
            <figure role="img" aria-label="Three-tier cloud architecture preview showing a request flowing from a user through a CDN and load balancer to application servers and a database" className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-2xl shadow-black/30 sm:p-7">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div><p className="text-xs uppercase tracking-[0.16em] text-muted">Visual Learning Studio</p><p className="mt-1 text-sm font-semibold">A request, made visible</p></div>
                <span className="rounded-md bg-accent/10 px-2 py-1 font-mono text-[10px] text-accent">SCENE PREVIEW</span>
              </div>
              <div aria-hidden="true" className="relative mt-8 grid grid-cols-5 items-center gap-2">
                <div className="col-span-1 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-raised text-lg">⌁</div><p className="mt-2 text-[10px] text-muted">User</p></div>
                <span className="text-center text-accent">⟶</span>
                <div className="col-span-1 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-accent/40 bg-accent/10 text-accent">CDN</div><p className="mt-2 text-[10px] text-muted">Edge</p></div>
                <span className="text-center text-accent">⟶</span>
                <div className="col-span-1 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-ok/40 bg-ok/10 text-ok">API</div><p className="mt-2 text-[10px] text-muted">App</p></div>
                <div className="col-start-5 row-start-2 text-center"><span className="text-accent">↓</span><div className="mx-auto mt-1 grid h-12 w-12 place-items-center rounded-xl border border-danger/40 bg-danger/10 text-danger">DB</div><p className="mt-2 text-[10px] text-muted">Data</p></div>
              </div>
              <figcaption className="mt-7 flex items-center justify-between border-t border-line pt-4 text-xs text-muted"><span>Curated three-tier cloud architecture</span><span>Explore the flow <span aria-hidden="true" className="text-accent">↗</span></span></figcaption>
            </figure>
            <div className="absolute -bottom-5 -left-4 hidden rounded-lg border border-line bg-bg px-4 py-3 text-xs shadow-xl sm:block"><span className="text-ok">●</span> You choose what ORBIT can see</div>
          </div>
        </section>

        <section aria-labelledby="capabilities-title" className="border-y border-line bg-surface/50">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div><p className="text-xs uppercase tracking-[0.18em] text-accent">Three ways to work</p><h2 id="capabilities-title" className="mt-2 text-2xl font-semibold sm:text-3xl">Context, clarity, and control.</h2></div>
              <p className="max-w-md text-sm leading-6 text-muted">One place to ask, explore, and act — without hiding the boundaries behind the interface.</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {capabilities.map((item) => <article key={item.number} className="group rounded-xl border border-line bg-bg p-5 transition-colors hover:border-accent/50 sm:p-6">
                <div className="flex items-center justify-between"><span className="font-mono text-xs text-muted">{item.number}</span><span aria-hidden="true" className="text-xl text-accent">{item.symbol}</span></div>
                <h3 className="mt-7 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
              </article>)}
            </div>
          </div>
        </section>

        <section aria-labelledby="privacy-title" className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:py-24">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-accent">Privacy by boundaries</p>
            <h2 id="privacy-title" className="mt-3 max-w-md text-3xl font-semibold leading-tight">Your context stays yours to direct.</h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-muted">ORBIT is local-first, not a promise that hosted inference never receives data. If a hosted provider is configured, your prompt and matching confirmed context may be sent for that request.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ["Approved memories only", "Only memories you save or confirm are used as chat context."],
              ["Authorized folders only", "ORBIT can inspect only folders you explicitly authorize."],
              ["No file change without approval", "Suggested edits are proposals; you review before any write."],
              ["Camera stays in your browser", "Camera frames are handled locally and are not uploaded."],
            ].map(([title, detail]) => <li key={title} className="rounded-xl border border-line bg-surface p-5"><h3 className="font-medium">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{detail}</p></li>)}
          </ul>
        </section>
      </main>

      <footer className="border-t border-line px-5 py-6 text-center text-xs text-muted sm:px-8">ORBIT · Local development build · Hosted model calls depend on your provider configuration.</footer>
    </div>
  );
}
