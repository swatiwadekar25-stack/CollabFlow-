import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

export default function Dashboard({ projects, onDelete }) {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const data = await apiRequest("/dashboard");

        if (active) {
          setDashboard(data);
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const summary = dashboard?.summary || {};

  const stats = [
    { label: "Total projects", value: summary.totalProjects ?? projects.length, icon: "▦" },
    { label: "Owned projects", value: summary.ownedProjects ?? 0, icon: "◈" },
    { label: "Projects joined", value: summary.joinedProjects ?? 0, icon: "♧" },
    { label: "Markdown notes", value: summary.totalNotes ?? 0, icon: "▤" },
    { label: "Shared files", value: summary.totalFiles ?? 0, icon: "⌘" },
    { label: "Workspace members", value: summary.totalMembers ?? 0, icon: "♙" },
  ];

  const contributions = dashboard?.contributions || [];
  const activities = dashboard?.activities || [];

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>
            Good to see you, {user?.name?.trim() || "Developer"} 👋
          </h1>
          <p className="muted">
            Your projects, team contributions and workspace activity.
          </p>
        </div>
        <Link to="/projects" className="primary-button">
          + New project
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          Dashboard analytics: {error}
        </div>
      )}

      <section className="stats-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className="stat-top">
              <span>{stat.label}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>
            <strong>{loading ? "—" : stat.value}</strong>
            <span className="stat-footnote">Workspace overview</span>
          </article>
        ))}
      </section>

      <div className="section-heading">
        <div>
          <h2>Your projects</h2>
          <p className="muted">Manage your work from one place.</p>
        </div>
        <Link className="text-link" to="/projects">View all →</Link>
      </div>

      {projects.length ? (
        <div className="project-grid">
          {projects.slice(0, 6).map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">▦</div>
          <h3>Your workspace starts here</h3>
          <p>Create your first project to organize notes, files and AI tools.</p>
          <Link to="/projects" className="primary-button">
            Create your first project
          </Link>
        </div>
      )}

      <section className="section-heading">
        <div>
          <h2>Contribution analytics</h2>
          <p className="muted">Notes and files contributed by each member.</p>
        </div>
      </section>

      <section className="stat-card">
        {loading ? (
          <p className="muted">Loading contributions...</p>
        ) : contributions.length ? (
          <div className="contribution-list">
            {contributions.map((member) => (
              <div className="contribution-row" key={member.id}>
                <div>
                  <strong>{member.name}</strong>
                  <p className="muted">{member.email || "Workspace member"}</p>
                </div>
                <div className="contribution-counts">
                  <span>{member.notes} notes</span>
                  <span>{member.files} files</span>
                  <strong>{member.total} total</strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">No contributions recorded yet.</p>
        )}
      </section>

      <section className="section-heading">
        <div>
          <h2>Recent workspace activity</h2>
          <p className="muted">Latest notes and file uploads.</p>
        </div>
      </section>

      <section className="stat-card">
        {loading ? (
          <p className="muted">Loading activity...</p>
        ) : activities.length ? (
          <div className="contribution-list">
            {activities.map((activity) => (
              <div className="contribution-row" key={activity.id}>
                <div>
                  <strong>{activity.title}</strong>
                  <p className="muted">
                    {activity.type} · {activity.project} · {activity.member}
                  </p>
                </div>
                <span className="muted">
                  {new Date(activity.date).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">No recent activity yet.</p>
        )}
      </section>

      <section className="ai-banner">
        <div className="ai-banner-icon">✦</div>
        <div>
          <h3>Meet your AI development assistant</h3>
          <p>
            Get code explanations, improve your notes and draft project
            documentation.
          </p>
        </div>
        <Link to="/projects" className="secondary-button">
          Explore workspace
        </Link>
      </section>
    </div>
  );
}
