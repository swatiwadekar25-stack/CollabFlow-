
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import MarkdownEditor from "../components/MarkdownEditor.jsx";
import ShareProject from "../components/ShareProject.jsx";
import CollaboratorManager from "../components/CollaboratorManager.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

export default function ProjectDetails({ projects }) {
  const { id } = useParams();

  const project = projects.find(
    (item) => String(item.id || item._id) === String(id)
  );

  const [aiMode, setAiMode] = useState("explain");
  const [aiInput, setAiInput] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const { token, user } = useAuth();

  if (!project) {
    return (
      <div className="page-content">
        <div className="empty-state">
          <h2>Project not found</h2>
          <p>This project may have been deleted or is unavailable.</p>
          <Link to="/projects" className="primary-button">
            Back to projects
          </Link>
        </div>
      </div>
    );
  }

  async function saveProjectNote(noteData) {
    await apiRequest("/notes", {
      method: "POST",
      body: JSON.stringify({
        ...noteData,
        projectId: project._id || project.id,
      }),
    });
  }

  async function handleAI(event) {
    event.preventDefault();

    const content = aiInput.trim();

    if (!content) {
      setAiResult("");
      setAiMessage("Please enter some text or code first.");
      return;
    }

    if (!token) {
      setAiResult("");
      setAiMessage("Session expired. Please sign in again.");
      return;
    }

    const aiRequests = {
      explain: {
        endpoint: "/gemini/explain",
        body: {
          content,
          projectName: project.name,
          description: project.description,
          technologies: project.technologies,
        },
      },

      improve: {
        endpoint: "/ai/ask",
        body: {
          prompt: `Review the following code or content and suggest improvements with explanations:\n\n${content}`,
        },
      },

      docs: {
        endpoint: "/gemini/docs",
        body: {
          content,
          projectName: project.name,
          description: project.description,
          technologies: project.technologies,
        },
      },

      readme: {
        endpoint: "/gemini/readme",
        body: {
          content,
          projectName: project.name,
          description: project.description,
          technologies: project.technologies,
        },
      },
    };

    const selectedRequest = aiRequests[aiMode];

    if (!selectedRequest) {
      setAiMessage("Invalid AI mode selected.");
      return;
    }

    setAiLoading(true);
    setAiMessage("Gemini is generating your response...");
    setAiResult("");

    try {
      const data = await apiRequest(selectedRequest.endpoint, {
        method: "POST",
        body: JSON.stringify(selectedRequest.body),
      });

      if (typeof data.answer !== "string" || !data.answer.trim()) {
        throw new Error("Gemini returned an empty response.");
      }

      setAiResult(data.answer);
      setAiMessage("");
    } catch (error) {
      setAiMessage(
        error.message || "Gemini request failed. Please try again."
      );
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="page-content">
      <Link to="/projects" className="back-link">
        ← Back to projects
      </Link>

      <div className="project-detail-header">
        <div className={`project-icon project-color-${project.color || 1}`}>
          {project.name.charAt(0).toUpperCase()}
        </div>

        <div>
          <span className="eyebrow">PROJECT WORKSPACE</span>
          <h1>{project.name}</h1>
          <p className="muted">{project.description}</p>
        </div>
      </div>

      <CollaboratorManager
        projectId={project._id || project.id}
        initialCollaborators={project.collaborators || []}
        isOwner={
          String(project.owner?._id || project.owner || "") ===
          String(user?.id || user?._id || "")
        }
      />

      <ShareProject projectId={project._id || project.id} />

      <div className="tag-list detail-tags">
        {(project.technologies || []).map((technology) => (
          <span className="tag" key={technology}>
            {technology}
          </span>
        ))}
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <MarkdownEditor
            initialValue={`# ${project.name}

## Overview
${project.description || ""}

## Tasks
- [ ] Plan the project
- [ ] Implement the main features
- [ ] Test the application
`}
            onSave={saveProjectNote}
          />

          <section className="panel">
            <div className="editor-heading">
              <div>
                <h2>Project resources</h2>
                <p className="muted">
                  Keep your notes, files and AI tools together.
                </p>
              </div>
            </div>

            <div className="resource-links">
              <Link to="/notes">▤ Markdown Notes →</Link>
              <Link to="/files">⌘ Files & Code →</Link>
            </div>
          </section>
        </div>

        <aside className="panel ai-panel">
          <div className="ai-panel-heading">
            <span className="ai-banner-icon">✦</span>

            <div>
              <h2>Gemini AI</h2>
              <p className="muted">Your coding assistant</p>
            </div>
          </div>

          <form onSubmit={handleAI}>
            <label htmlFor="ai-mode">What do you need?</label>

            <select
              id="ai-mode"
              value={aiMode}
              onChange={(event) => {
                setAiMode(event.target.value);
                setAiResult("");
                setAiMessage("");
              }}
            >
              <option value="explain">Explain code or notes</option>
              <option value="improve">Suggest improvements</option>
              <option value="docs">Generate documentation</option>
              <option value="readme">Generate README</option>
            </select>

            <label htmlFor="ai-input">Paste your text or code</label>

            <textarea
              id="ai-input"
              value={aiInput}
              onChange={(event) => setAiInput(event.target.value)}
              rows={8}
              maxLength={10000}
              placeholder="Paste code or describe your project..."
            />

            <button
              type="submit"
              className="primary-button full-width"
              disabled={aiLoading}
            >
              {aiLoading ? "Generating..." : "✦ Generate with Gemini"}
            </button>
          </form>

          {aiMessage && (
            <div className="alert alert-info" role="status">
              {aiMessage}
            </div>
          )}

          {aiResult && (
            <div className="ai-result">
              <h3>Gemini Response</h3>
              <pre className="markdown-preview">{aiResult}</pre>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
