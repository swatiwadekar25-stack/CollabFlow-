import { useState } from "react";
import { apiRequest } from "../services/api.js";

export default function ShareProject({ projectId }) {
  const [shareUrl, setShareUrl] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function generateLink() {
    try {
      setLoading(true);
      setMessage("");

      const data = await apiRequest(`/share/projects/${projectId}`, {
        method: "POST",
      });

      const url = `${window.location.origin}/share/${data.shareToken}`;
      setShareUrl(url);
      setMessage("Public link generated.");
    } catch (error) {
      setMessage(error.message || "Unable to generate share link.");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setMessage("Link copied to clipboard.");
    } catch {
      setMessage("Could not copy automatically. Select and copy the link.");
    }
  }

  async function revokeLink() {
    if (!window.confirm("Revoke this public link? Anyone using it will lose access.")) {
      return;
    }

    try {
      setLoading(true);
      await apiRequest(`/share/projects/${projectId}`, {
        method: "DELETE",
      });
      setShareUrl("");
      setMessage("Public link revoked.");
    } catch (error) {
      setMessage(error.message || "Unable to revoke link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <div className="editor-heading">
        <div>
          <h2>Public project link</h2>
          <p className="muted">
            Anyone with this link can view the shared project.
          </p>
        </div>
      </div>

      {shareUrl ? (
        <>
          <input
            aria-label="Public share link"
            readOnly
            value={shareUrl}
            onFocus={(event) => event.target.select()}
          />
          <div className="resource-links">
            <button type="button" className="primary-button" onClick={copyLink}>
              Copy link
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={revokeLink}
              disabled={loading}
            >
              Revoke link
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          className="primary-button"
          onClick={generateLink}
          disabled={loading}
        >
          {loading ? "Please wait..." : "Generate public link"}
        </button>
      )}

      {message && <p className="muted" role="status">{message}</p>}
    </section>
  );
}
