import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./app/Shell";
import { WorkspaceProvider } from "./app/WorkspaceContext";
<<<<<<< HEAD
import { AuthProvider, RequireDemoSession } from "./app/AuthContext";
import { ChatPage } from "./features/chat/ChatPage";
import { HomePage } from "./features/home/HomePage";
import { LandingPage } from "./features/home/LandingPage";
import { LoginPage } from "./features/home/LoginPage";
import { MemoryPage } from "./features/memory/MemoryPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";
import { SettingsPage } from "./features/settings/SettingsPage";
import { SkillsPage } from "./features/skills/SkillsPage";
import { TasksPage } from "./features/tasks/TasksPage";
=======
import { PageLoader } from "./components/ui";
import { HomePage } from "./features/home/HomePage";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/sora";
import "@fontsource-variable/figtree";
import "@fontsource-variable/jetbrains-mono";
>>>>>>> bf89046a12c9dc0b1bcd6809d32a60b527b6d772
import "./styles/index.css";

// Lazy-load feature pages so Three.js, MediaPipe, and other heavy deps
// only download when the user navigates to that route.
const ChatPage = lazy(() => import("./features/chat/ChatPage").then((m) => ({ default: m.ChatPage })));
const ProjectsPage = lazy(() => import("./features/projects/ProjectsPage").then((m) => ({ default: m.ProjectsPage })));
const VisualLearningPage = lazy(() => import("./vision/VisualLearningPage").then((m) => ({ default: m.VisualLearningPage })));
const MemoryPage = lazy(() => import("./features/memory/MemoryPage").then((m) => ({ default: m.MemoryPage })));
const SkillsPage = lazy(() => import("./features/skills/SkillsPage").then((m) => ({ default: m.SkillsPage })));
const TasksPage = lazy(() => import("./features/tasks/TasksPage").then((m) => ({ default: m.TasksPage })));
const SettingsPage = lazy(() => import("./features/settings/SettingsPage").then((m) => ({ default: m.SettingsPage })));

const client = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
const VisualLearningPage = React.lazy(() => import("./features/visual-learning/VisualLearningPage").then((module) => ({ default: module.VisualLearningPage })));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <WorkspaceProvider>
        <BrowserRouter>
<<<<<<< HEAD
          <AuthProvider>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route element={<RequireDemoSession><Shell /></RequireDemoSession>}>
                <Route path="home" element={<HomePage />} />
                <Route path="chat" element={<ChatPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="visual" element={<React.Suspense fallback={<div role="status" className="p-6 text-sm text-muted">Loading Visual Learning Studio…</div>}><VisualLearningPage /></React.Suspense>} />
                <Route path="memory" element={<MemoryPage />} />
                <Route path="skills" element={<SkillsPage />} />
                <Route path="tasks" element={<TasksPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
=======
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<HomePage />} />
              <Route path="chat" element={<Suspense fallback={<PageLoader />}><ChatPage /></Suspense>} />
              <Route path="projects" element={<Suspense fallback={<PageLoader />}><ProjectsPage /></Suspense>} />
              <Route path="visual" element={<Suspense fallback={<PageLoader />}><VisualLearningPage /></Suspense>} />
              <Route path="memory" element={<Suspense fallback={<PageLoader />}><MemoryPage /></Suspense>} />
              <Route path="skills" element={<Suspense fallback={<PageLoader />}><SkillsPage /></Suspense>} />
              <Route path="tasks" element={<Suspense fallback={<PageLoader />}><TasksPage /></Suspense>} />
              <Route path="settings" element={<Suspense fallback={<PageLoader />}><SettingsPage /></Suspense>} />
            </Route>
          </Routes>
>>>>>>> bf89046a12c9dc0b1bcd6809d32a60b527b6d772
        </BrowserRouter>
      </WorkspaceProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
