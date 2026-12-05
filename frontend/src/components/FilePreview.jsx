const TEXT_EXTENSIONS = [
  ".txt", ".md", ".js", ".jsx", ".ts", ".tsx",
  ".html", ".css", ".json", ".py", ".java", ".c", ".cpp",
];

export default function FilePreview({
  file,
  onRemove,
  onDownload,
  onPreview,
  previewUrl,
}) {
  const name = file.originalName || file.name || "Untitled file";
  const mimeType = file.mimeType || file.type || "";
  const extension = name.slice(name.lastIndexOf(".")).toLowerCase();
  const canPreview = TEXT_EXTENSIONS.includes(extension);
  const size = file.size
    ? `${(file.size / 1024).toFixed(1)} KB`
    : file.sizeLabel || "";

  return (
    <article className="file-card">
      <div className="file-icon">
        {mimeType.startsWith("image/") ? "▧" : "</>"}
      </div>

      <div className="file-info">
        <strong>{name}</strong>
        <span>{size}</span>

        {previewUrl && mimeType.startsWith("image/") && (
          <img
            src={previewUrl}
            alt={name}
            className="file-image-preview"
          />
        )}
      </div>

      <div className="file-actions">
        {canPreview && onPreview && (
          <button
            type="button"
            className="secondary-button"
            onClick={() => onPreview(file)}
          >
            Preview
          </button>
        )}

        {onDownload && (
          <button
            type="button"
            className="secondary-button"
            onClick={() => onDownload(file)}
          >
            Download
          </button>
        )}

        {onRemove && (
          <button
            type="button"
            className="icon-button"
            onClick={() => onRemove(file._id)}
            aria-label={`Delete ${name}`}
          >
            ×
          </button>
        )}
      </div>
    </article>
  );
}
