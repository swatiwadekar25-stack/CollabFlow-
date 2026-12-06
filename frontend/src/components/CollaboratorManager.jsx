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
    <section className="panel collaboration-panel">
      <div className="collab-heading">
        <div className="collab-icon">♧</div>
        <div>
          <h2>Project collaborators</h2>
          <p>Build together. Share ideas and work as a team.</p>
        </div>
        <span className="collab-count">
          {collaborators.length} {collaborators.length === 1 ? "member" : "members"}
        </span>
      </div>

      {isOwner && (
        <form className="collaborator-form" onSubmit={addCollaborator}>
          <label htmlFor="collaborator-email">Invite a team member</label>
          <div className="collaborator-form-row">
            <input
              id="collaborator-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter member's email address"
              required
            />
            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? "Please wait..." : "+ Add member"}
            </button>
          </div>
          <span className="collab-hint">
            Invite registered CollabSphere members using their email address.
          </span>
        </form>
      )}

      <div className="collaborator-list">
        {collaborators.length ? (
          collaborators.map((member) => (
            <div
              className="collaborator-member"
              key={member.user || member.email}
            >
              <div className="member-avatar">
                {(member.name || member.email || "M").charAt(0).toUpperCase()}
              </div>
              <div className="member-details">
                <strong>{member.name}</strong>
                <span>{member.email}</span>
              </div>

              {isOwner && member.user && (
                <button
                  type="button"
                  className="secondary-button member-remove"
                  disabled={loading}
                  onClick={() => removeCollaborator(member.user)}
                >
                  Remove
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="collab-empty">
            <span className="collab-empty-icon">＋</span>
            <strong>Your team starts here</strong>
            <p>No collaborators yet. Invite someone to work on this project.</p>
          </div>
        )}
      </div>

      {message && (
        <p className="collab-status" role="status">{message}</p>
      )}
    </section>
  );
}
