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
    <section className="panel public-share-panel">
      <div className="collab-heading">
        <div className="share-icon">↗</div>
        <div>
          <h2>Public project link</h2>
          <p>Share your work with anyone, anywhere.</p>
        </div>
        <span className="share-status">
          <span className="share-status-dot" />
          {shareUrl ? "Active" : "Not shared"}
        </span>
      </div>

      <div className="share-content">
        <div className="share-info">
          <strong>Make your project accessible</strong>
          <p>
            Anyone with the public link can view your shared project.
            You can revoke access whenever you want.
          </p>
        </div>

        {shareUrl ? (
          <div className="share-link-area">
            <label htmlFor="public-share-link">Your public link</label>
            <input
              id="public-share-link"
              className="share-link-input"
              aria-label="Public share link"
              readOnly
              value={shareUrl}
              onFocus={(event) => event.target.select()}
            />
            <div className="share-actions">
              <button
                type="button"
                className="primary-button"
                onClick={copyLink}
              >
                Copy link
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={revokeLink}
                disabled={loading}
              >
                {loading ? "Please wait..." : "Revoke access"}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="primary-button generate-share-button"
            onClick={generateLink}
            disabled={loading}
          >
            {loading ? "Please wait..." : "↗  Generate public link"}
          </button>
        )}
      </div>

      {message && (
        <p className="collab-status" role="status">{message}</p>
      )}
    </section>
  );
}
