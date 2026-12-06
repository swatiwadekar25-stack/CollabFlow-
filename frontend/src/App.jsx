import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectDetails from "./pages/ProjectDetails.jsx";
import Notes from "./pages/Notes.jsx";
import Files from "./pages/Files.jsx";
import PublicProject from "./pages/PublicProject.jsx";
import Home from "./pages/Home.jsx";

import { useAuth } from "./context/AuthContext.jsx";
import { apiRequest } from "./services/api.js";

function normalizeProject(project) {
  return {
    ...project,
    id: project._id || project.id,
    name: project.title || project.name,
  };
}

function WorkspaceLayout({
  projects,
  onCreate,
  onDelete,
  projectsError,
  projectsLoading,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Navbar onMenuClick={() => setSidebarOpen((open) => !open)} />

      <div className="workspace">
        {sidebarOpen && (
          <button
            className="sidebar-overlay"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className={`sidebar-wrapper ${sidebarOpen ? "sidebar-open" : ""}`}>
          <Sidebar onNavigate={() => setSidebarOpen(false)} />
        </div>

        <main className="main-content">
          {projectsError && (
            <div className="alert alert-error" role="alert">
              {projectsError}
            </div>
          )}

          <Routes>
            <Route
              path="/dashboard"
              element={
                <Dashboard
                  projects={projects}
                  onDelete={onDelete}
                />
              }
            />
            <Route
              path="/projects"
              element={
                <Projects
                  projects={projects}
                  onCreate={onCreate}
                  onDelete={onDelete}
                  loading={projectsLoading}
                />
              }
            />
            <Route
              path="/projects/:id"
              element={<ProjectDetails projects={projects} />}
            />
            <Route path="/notes" element={<Notes projects={projects} />} />
            <Route path="/files" element={<Files projects={projects} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();
  const location = useLocation();

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState("");

  useEffect(() => {
    let active = true;

    if (!user) {
      setProjects([]);
      setProjectsError("");
      setProjectsLoading(false);
      return () => {
        active = false;
      };
    }

    async function loadProjects() {
      setProjectsLoading(true);
      setProjectsError("");

      try {
        const data = await apiRequest("/projects");

        if (active) {
          setProjects((data.projects || []).map(normalizeProject));
        }
      } catch (error) {
        if (active) {
          setProjectsError(error.message);
        }
      } finally {
        if (active) {
          setProjectsLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      active = false;
    };
  }, [user]);

  async function createProject(data) {
    setProjectsError("");

    try {
      const response = await apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify({
          title: data.name,
          description: data.description,
          technologies: data.technologies,
        }),
      });

      const newProject = normalizeProject(response.project);
      setProjects((previous) => [newProject, ...previous]);

      return newProject;
    } catch (error) {
      setProjectsError(error.message);
      throw error;
    }
  }

  async function deleteProject(id) {
    const project = projects.find((item) => item.id === id);
    if (!project) return;

    if (!window.confirm(`Delete "${project.name}" permanently?`)) {
      return;
    }

    setProjectsError("");

    try {
      await apiRequest(`/projects/${id}`, {
        method: "DELETE",
      });

      setProjects((previous) =>
        previous.filter((item) => item.id !== id)
      );
    } catch (error) {
      setProjectsError(error.message);
    }
  }

  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Home />} />
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <Register />}
      />

      <Route path="/share/:token" element={<PublicProject />} />

      <Route element={<ProtectedRoute />}>
        <Route
          path="/*"
          element={
            isAuthPage ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <WorkspaceLayout
                projects={projects}
                onCreate={createProject}
                onDelete={deleteProject}
                projectsError={projectsError}
                projectsLoading={projectsLoading}
              />
            )
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
