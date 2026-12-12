import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./app/Shell";
import { WorkspaceProvider } from "./app/WorkspaceContext";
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
import "./styles/index.css";

const client = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
const VisualLearningPage = React.lazy(() => import("./features/visual-learning/VisualLearningPage").then((module) => ({ default: module.VisualLearningPage })));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <WorkspaceProvider>
        <BrowserRouter>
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
        </BrowserRouter>
      </WorkspaceProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
