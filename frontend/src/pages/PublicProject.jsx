import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../services/api.js";

export default function PublicProject() {
  const { token } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProject() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(`/share/${encodeURIComponent(token)}`);

        if (active) setProject(data.project);
      } catch (err) {
        if (active) setError(err.message || "This project is unavailable.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProject();

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <main className="public-page">
      <Link className="brand" to="/">
        <span className="brand-mark">C</span>
        <span>Collab<span className="brand-accent">Sphere</span></span>
      </Link>

      {loading ? (
        <p className="muted">Loading shared project...</p>
      ) : error ? (
        <>
          <h1>Project unavailable</h1>
          <p className="muted">{error}</p>
          <Link to="/" className="text-link">Go to CollabSphere</Link>
        </>
      ) : project ? (
        <>
          <span className="eyebrow public-label">PUBLIC PROJECT</span>
          <h1>{project.title}</h1>
          <p className="public-description">{project.description}</p>

          <p className="muted">Shared by {project.owner}</p>

          <h2>Technologies</h2>
          <div className="tag-list">
            {(project.technologies || []).map((technology) => (
              <span className="tag" key={technology}>{technology}</span>
            ))}
          </div>

          <div className="resource-links">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer">
                GitHub repository →
              </a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer">
                Live application →
              </a>
            )}
          </div>

          {project.readme && (
            <section className="panel">
              <h2>README</h2>
              <pre className="markdown-preview">{project.readme}</pre>
            </section>
          )}
        </>
      ) : null}
    </main>
  );
}
