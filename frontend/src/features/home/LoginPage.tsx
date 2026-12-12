import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { SessionLoading, useDemoSession } from "../../app/AuthContext";
import { Button } from "../../components/ui";

type LoginLocationState = { from?: string; reason?: string } | null;

function safeReturnPath(value: unknown) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && value !== "/login" ? value : "/home";
}

export function LoginPage() {
  const { status, login, notice } = useDemoSession();
  const location = useLocation();
  const navigate = useNavigate();
  if (status === "loading") return <SessionLoading />;
  if (status === "authenticated") return <Navigate to="/home" replace />;
  const state = location.state as LoginLocationState;
  const message = state?.reason ?? notice;

  return (
    <main className="grid min-h-screen place-items-center bg-bg px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-black/20 sm:p-8">
        <Link to="/" aria-label="Return to ORBIT landing page" className="text-xs font-bold tracking-[0.2em] text-accent">ORBIT</Link>
        <h1 className="mt-7 text-2xl font-semibold">Continue to ORBIT</h1>
        <p className="mt-2 text-sm leading-6 text-muted">This checkout has no account authentication service. Continue locally in demo mode to explore the workspace.</p>
        {message && <p role="alert" className="mt-4 rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm text-text">{message}</p>}
        <Button variant="primary" className="mt-6 w-full py-2.5" onClick={() => { login(); navigate(safeReturnPath(state?.from), { replace: true }); }}>Continue in demo mode</Button>
        <p className="mt-4 text-xs leading-5 text-muted">Demo access is a browser-only navigation gate, not a secure login. It does not protect the local API.</p>
        <Link to="/" className="mt-6 inline-block rounded-sm text-sm text-muted hover:text-text">← Back to the public page</Link>
      </div>
    </main>
  );
}
