import { useState } from "react";

const starterText = `# Project Notes

## Objective
Describe what this project should accomplish.

## Tasks
- [ ] Plan the feature
- [ ] Implement the feature
- [ ] Test the feature

## Ideas
Write your ideas here.
`;

export default function MarkdownEditor({
  initialValue,
  initialTitle,
  onSave,
  saveLabel = "Save note",
}) {
  const [content, setContent] = useState(initialValue ?? starterText);
  const [title, setTitle] = useState(initialTitle ?? "Project Notes");
  const [preview, setPreview] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!title.trim()) {
      setMessage("Please enter a note title.");
      return;
    }

    if (!onSave) {
      setMessage("Save action is unavailable.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");
      await onSave({ title: title.trim(), content });
      setMessage("Note saved successfully.");
    } catch (error) {
      setMessage(error.message || "Unable to save note.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel markdown-panel">
      <div className="editor-heading">
        <div>
          <h2>Markdown editor</h2>
          <p className="muted">Write project documentation and notes.</p>
        </div>
        <button
          className="secondary-button"
          onClick={() => setPreview((value) => !value)}
          type="button"
        >
          {preview ? "Edit" : "Preview"}
        </button>
      </div>

      <label htmlFor="note-title">Note title</label>
      <input
        id="note-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={150}
      />

      <div className="editor-toolbar">
        <span>Markdown</span>
        <span>{content.length} characters</span>
      </div>

      {preview ? (
        <pre className="markdown-preview">{content}</pre>
      ) : (
        <textarea
          className="markdown-input"
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            setMessage("");
          }}
          rows={14}
          placeholder="Write your Markdown here..."
        />
      )}

      <div className="editor-footer">
        <span className="muted">{message || "Markdown source editor"}</span>
        <button
          className="primary-button"
          onClick={handleSave}
          disabled={saving}
          type="button"
        >
          {saving ? "Saving..." : saveLabel}
        </button>
      </div>
    </section>
  );
}
