import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

export const DEMO_SESSION_STORAGE_KEY = "orbit.demoSession";
const SESSION_LIFETIME_MS = 12 * 60 * 60 * 1000;

type AuthStatus = "loading" | "authenticated" | "unauthenticated";
type AuthState = { status: AuthStatus; expiresAt: number | null; notice: string | null };
type AuthContextValue = AuthState & { login: () => void; logout: () => void };
type StoredSession = { expiresAt: number };

const AuthContext = createContext<AuthContextValue | null>(null);

function isStoredSession(value: unknown): value is StoredSession {
  return typeof value === "object" && value !== null &&
    "expiresAt" in value && typeof value.expiresAt === "number" &&
    Number.isFinite(value.expiresAt);
}

function removeStoredSession(): boolean {
  try {
    window.localStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
    return true;
  } catch (error) {
    if (error instanceof DOMException) return false;
    throw error;
  }
}

function restoreSession(): AuthState {
  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(DEMO_SESSION_STORAGE_KEY);
  } catch (error) {
    if (error instanceof DOMException) {
      return { status: "unauthenticated", expiresAt: null, notice: "Browser storage is unavailable. Demo access will only last until this page is closed." };
    }
    throw error;
  }
  if (!serialized) return { status: "unauthenticated", expiresAt: null, notice: null };

  let value: unknown;
  try {
    value = JSON.parse(serialized);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    const cleared = removeStoredSession();
    return { status: "unauthenticated", expiresAt: null, notice: cleared ? "The saved demo session was invalid and has been cleared." : "The saved demo session is invalid, and browser storage could not clear it." };
  }

  if (!isStoredSession(value) || value.expiresAt <= Date.now()) {
    const expired = isStoredSession(value) && value.expiresAt <= Date.now();
    const cleared = removeStoredSession();
    return {
      status: "unauthenticated",
      expiresAt: null,
      notice: expired
        ? cleared ? "Your demo session expired. Continue again to open the workspace." : "Your demo session expired, but browser storage could not clear it."
        : cleared ? "The saved demo session was invalid and has been cleared." : "The saved demo session is invalid, and browser storage could not clear it.",
    };
  }

  return { status: "authenticated", expiresAt: value.expiresAt, notice: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading", expiresAt: null, notice: null });

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      const restored = restoreSession();
      if (active) setState(restored);
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (state.status !== "authenticated" || state.expiresAt === null) return;
    const timeout = window.setTimeout(() => {
      const cleared = removeStoredSession();
      setState({
        status: "unauthenticated",
        expiresAt: null,
        notice: cleared ? "Your demo session expired. Continue again to open the workspace." : "Your demo session expired, but browser storage could not clear it.",
      });
    }, Math.max(0, state.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [state.status, state.expiresAt]);

  const login = useCallback(() => {
    const expiresAt = Date.now() + SESSION_LIFETIME_MS;
    let notice: string | null = null;
    try {
      window.localStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify({ expiresAt }));
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      notice = "Browser storage is unavailable. Demo access will only last until this page is closed.";
    }
    setState({ status: "authenticated", expiresAt, notice });
  }, []);

  const logout = useCallback(() => {
    const cleared = removeStoredSession();
    setState({
      status: "unauthenticated",
      expiresAt: null,
      notice: cleared ? null : "Browser storage could not clear the saved demo session.",
    });
  }, []);

  const value = useMemo(() => ({ ...state, login, logout }), [state, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useDemoSession() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useDemoSession must be used within AuthProvider");
  return value;
}

export function SessionLoading() {
  return <main className="grid min-h-screen place-items-center bg-bg p-6 text-center" role="status" aria-live="polite">
    <div><p className="text-sm font-semibold tracking-[0.2em] text-accent">ORBIT</p><p className="mt-3 text-sm text-muted">Checking your session…</p></div>
  </main>;
}

export function RequireDemoSession({ children }: { children: ReactNode }) {
  const { status, notice } = useDemoSession();
  const location = useLocation();
  if (status === "loading") return <SessionLoading />;
  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location.pathname, reason: notice }} />;
  }
  return children;
}
