import { useEffect, useState } from "react";
import FilePreview from "../components/FilePreview.jsx";
import { apiDownload, apiRequest } from "../services/api.js";

export default function Files({ projects = [] }) {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [files, setFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState({});
  const [textPreview, setTextPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedProjectId && projects.length) {
      setSelectedProjectId(projects[0]._id || projects[0].id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (!selectedProjectId) {
      setFiles([]);
      return;
    }

    let active = true;

    async function loadFiles() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(
          `/files?projectId=${encodeURIComponent(selectedProjectId)}`
        );

        if (active) setFiles(data.files || []);
      } catch (err) {
        if (active) setError(err.message || "Unable to load files.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFiles();

    return () => {
      active = false;
    };
  }, [selectedProjectId]);

  useEffect(() => {
    let active = true;
    const createdUrls = [];

    async function loadImagePreviews() {
      const imageFiles = files.filter((file) =>
        (file.mimeType || "").startsWith("image/")
      );

      const entries = await Promise.all(
        imageFiles.map(async (file) => {
          try {
            const blob = await apiDownload(`/files/${file._id}/download`);
            const url = URL.createObjectURL(blob);
            createdUrls.push(url);
            return [file._id, url];
          } catch {
            return [file._id, null];
          }
        })
      );

      if (active) {
        setPreviewUrls(
          Object.fromEntries(entries.filter((entry) => entry[1]))
        );
      } else {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
      }
    }

    setPreviewUrls({});
    loadImagePreviews();

    return () => {
      active = false;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  async function handlePreview(file) {
    try {
      setPreviewLoading(true);
      setError("");
      setTextPreview(null);

      const data = await apiRequest(`/files/${file._id}/preview`);
      setTextPreview(data);
    } catch (err) {
      setError(err.message || "Unable to preview this file.");
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleUpload(event) {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";

    if (!selected.length) return;

    if (!selectedProjectId) {
      setError("Please select a project before uploading files.");
      return;
    }

    try {
      setUploading(true);
      setError("");

      for (const file of selected) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("projectId", selectedProjectId);

        const data = await apiRequest("/files", {
          method: "POST",
          body: formData,
        });

        setFiles((previous) => [data.file, ...previous]);
      }
    } catch (err) {
      setError(err.message || "File upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(file) {
    try {
      setError("");
      const blob = await apiDownload(`/files/${file._id}/download`);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = file.originalName || "download";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err.message || "Download failed.");
    }
  }

  async function handleDelete(fileId) {
    if (!window.confirm("Are you sure you want to delete this file?")) return;

    try {
      await apiRequest(`/files/${fileId}`, { method: "DELETE" });
      setFiles((previous) =>
        previous.filter((file) => file._id !== fileId)
      );

      if (textPreview?._id === fileId) setTextPreview(null);
    } catch (err) {
      setError(err.message || "Unable to delete file.");
    }
  }

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">PROJECT RESOURCES</span>
          <h1>Files & Code</h1>
          <p className="muted">
            Upload, preview and manage project files.
          </p>
        </div>

        <label className="primary-button upload-button">
          {uploading ? "Uploading..." : "+ Upload files"}
          <input
            type="file"
            multiple
            disabled={uploading || !selectedProjectId}
            onChange={handleUpload}
            accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp,.js,.jsx,.ts,.tsx,.html,.css,.json,.py,.java,.c,.cpp"
          />
        </label>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <h3>No projects available</h3>
          <p>Create a project before uploading files.</p>
        </div>
      ) : (
        <>
          <div className="panel">
            <label htmlFor="files-project">Select project</label>
            <select
              id="files-project"
              value={selectedProjectId}
              onChange={(event) => {
                setSelectedProjectId(event.target.value);
                setTextPreview(null);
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

          {textPreview && (
            <section className="panel">
              <div className="editor-heading">
                <div>
                  <h2>{textPreview.fileName}</h2>
                  <p className="muted">Text / code preview</p>
                </div>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setTextPreview(null)}
                >
                  Close preview
                </button>
              </div>

              <pre className="markdown-preview">{textPreview.content}</pre>
            </section>
          )}

          {previewLoading && (
            <p className="muted">Loading file preview...</p>
          )}

          {loading ? (
            <p className="muted">Loading files...</p>
          ) : files.length ? (
            <div className="file-grid">
              {files.map((file) => (
                <FilePreview
                  key={file._id}
                  file={file}
                  previewUrl={previewUrls[file._id]}
                  onPreview={handlePreview}
                  onDownload={handleDownload}
                  onRemove={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">⌘</div>
              <h3>No files uploaded</h3>
              <p>Upload a file to store it with this project.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
