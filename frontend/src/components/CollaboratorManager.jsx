import { useState } from "react";
import { apiRequest } from "../services/api.js";

export default function CollaboratorManager({
  projectId,
  initialCollaborators = [],
  isOwner,
}) {
  const [collaborators, setCollaborators] = useState(initialCollaborators);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function addCollaborator(event) {
    event.preventDefault();

    if (!email.trim()) return;

    try {
      setLoading(true);
      setMessage("");

      const data = await apiRequest(
        `/projects/${projectId}/collaborators`,
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      setCollaborators(data.project.collaborators || []);
      setEmail("");
      setMessage(data.message || "Collaborator added.");
    } catch (error) {
      setMessage(error.message || "Unable to add collaborator.");
    } finally {
      setLoading(false);
    }
  }

  async function removeCollaborator(userId) {
    if (!window.confirm("Remove this collaborator from the project?")) return;

    try {
      setLoading(true);
      setMessage("");

      const data = await apiRequest(
        `/projects/${projectId}/collaborators/${userId}`,
        { method: "DELETE" }
      );

      setCollaborators(data.project.collaborators || []);
      setMessage(data.message || "Collaborator removed.");
    } catch (error) {
      setMessage(error.message || "Unable to remove collaborator.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <div className="editor-heading">
        <div>
          <h2>Project collaborators</h2>
          <p className="muted">
            Work together with other registered CollabSphere members.
          </p>
        </div>
      </div>

      {isOwner && (
        <form onSubmit={addCollaborator}>
          <label htmlFor="collaborator-email">Member email</label>
          <div className="resource-links">
            <input
              id="collaborator-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="member@example.com"
              required
            />
            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Add member"}
            </button>
          </div>
        </form>
      )}

      {collaborators.length ? (
        <div className="collaborator-list">
          {collaborators.map((member) => (
            <div className="resource-links" key={member.user || member.email}>
              <div>
                <strong>{member.name}</strong>
                <p className="muted">{member.email}</p>
              </div>

              {isOwner && member.user && (
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={() => removeCollaborator(member.user)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">No collaborators have been added yet.</p>
      )}

      {message && <p className="muted" role="status">{message}</p>}
    </section>
  );
}
