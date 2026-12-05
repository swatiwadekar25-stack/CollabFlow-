import { useEffect, useState } from "react";
import MarkdownEditor from "../components/MarkdownEditor.jsx";
import { apiRequest } from "../services/api.js";

export default function Notes({ projects = [] }) {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [notes, setNotes] = useState([]);
  const [editingNote, setEditingNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedProjectId && projects.length) {
      setSelectedProjectId(projects[0]._id || projects[0].id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (!selectedProjectId) {
      setNotes([]);
      return;
    }

    let active = true;

    async function loadNotes() {
      try {
        setLoading(true);
        setError("");
        const data = await apiRequest(
          `/notes?projectId=${encodeURIComponent(selectedProjectId)}`
        );
        if (active) setNotes(data.notes || []);
      } catch (err) {
        if (active) setError(err.message || "Unable to load notes.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadNotes();

    return () => {
      active = false;
    };
  }, [selectedProjectId]);

  async function saveNote(noteData) {
    if (!selectedProjectId) {
      throw new Error("Please select a project first.");
    }

    if (editingNote) {
      const data = await apiRequest(`/notes/${editingNote._id}`, {
        method: "PATCH",
        body: JSON.stringify(noteData),
      });

      setNotes((previous) =>
        previous.map((note) =>
          note._id === editingNote._id ? data.note : note
        )
      );
      setEditingNote(null);
    } else {
      const data = await apiRequest("/notes", {
        method: "POST",
        body: JSON.stringify({
          ...noteData,
          projectId: selectedProjectId,
        }),
      });

      setNotes((previous) => [data.note, ...previous]);
    }
  }

  async function deleteNote(noteId) {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await apiRequest(`/notes/${noteId}`, { method: "DELETE" });
      setNotes((previous) => previous.filter((note) => note._id !== noteId));
      if (editingNote?._id === noteId) setEditingNote(null);
    } catch (err) {
      setError(err.message || "Unable to delete note.");
    }
  }

  const selectedProject = projects.find(
    (project) => (project._id || project.id) === selectedProjectId
  );

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">DOCUMENTATION</span>
          <h1>Markdown Notes</h1>
          <p className="muted">Save and manage notes for your projects.</p>
        </div>
        <span className="tag">{notes.length} saved notes</span>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <h3>No projects available</h3>
          <p>Create a project before adding notes.</p>
        </div>
      ) : (
        <>
          <div className="panel">
            <label htmlFor="notes-project">Select project</label>
            <select
              id="notes-project"
              value={selectedProjectId}
              onChange={(event) => {
                setSelectedProjectId(event.target.value);
                setEditingNote(null);
                setError("");
              }}
            >
              {projects.map((project) => {
                const projectId = project._id || project.id;
                return (
                  <option key={projectId} value={projectId}>
                    {project.title || project.name}
                  </option>
                );
              })}
            </select>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <MarkdownEditor
            key={`${selectedProjectId}-${editingNote?._id || "new"}`}
            initialValue={editingNote?.content}
            initialTitle={editingNote?.title || "Project Notes"}
            onSave={saveNote}
            saveLabel={editingNote ? "Update note" : "Save note"}
          />

          {editingNote && (
            <button
              className="secondary-button"
              type="button"
              onClick={() => setEditingNote(null)}
            >
              Cancel editing
            </button>
          )}

          <section className="panel saved-notes">
            <h2>Saved notes {selectedProject ? `— ${selectedProject.name || selectedProject.title}` : ""}</h2>

            {loading ? (
              <p className="muted">Loading notes...</p>
            ) : notes.length === 0 ? (
              <p className="muted">No notes saved for this project yet.</p>
            ) : (
              notes.map((note) => (
                <article className="saved-note-row" key={note._id}>
                  <div>
                    <strong>{note.title}</strong>
                    <p className="muted">
                      {(note.content || "").slice(0, 120)}
                    </p>
                  </div>
                  <div className="note-actions">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => setEditingNote(note)}
                    >
                      Edit
                    </button>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => deleteNote(note._id)}
                      aria-label={`Delete ${note.title}`}
                    >
                      ×
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
