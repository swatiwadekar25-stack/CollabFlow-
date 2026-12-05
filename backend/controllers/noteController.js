import mongoose from "mongoose";
import Note from "../models/Note.js";
import Project from "../models/Project.js";

const validId = (id) => mongoose.isValidObjectId(id);

const getAccessibleProject = (projectId, userId) =>
  Project.findOne({
    _id: projectId,
    $or: [
      { owner: userId },
      { "collaborators.user": userId },
    ],
  });

const createNote = async (req, res, next) => {
  try {
    const { title, content, projectId } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof projectId !== "string" ||
      !validId(projectId)
    ) {
      return res.status(400).json({
        message: "A note title and valid projectId are required.",
      });
    }

    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({
        message: "Note content must be text.",
      });
    }

    const project = await getAccessibleProject(projectId, req.user._id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied.",
      });
    }

    const note = await Note.create({
      title: title.trim(),
      content: content ?? "",
      project: project._id,
      owner: req.user._id,
    });

    res.status(201).json({ message: "Note created.", note });
  } catch (error) {
    next(error);
  }
};

const getNotes = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.projectId) {
      if (!validId(req.query.projectId)) {
        return res.status(400).json({ message: "Invalid project ID." });
      }

      const project = await getAccessibleProject(
        req.query.projectId,
        req.user._id
      );

      if (!project) {
        return res.status(404).json({
          message: "Project not found or access denied.",
        });
      }

      filter.project = project._id;
    } else {
      const projects = await Project.find({
        $or: [
          { owner: req.user._id },
          { "collaborators.user": req.user._id },
        ],
      }).select("_id");

      filter.project = { $in: projects.map((project) => project._id) };
    }

    const notes = await Note.find(filter)
      .populate("owner", "name email")
      .sort({ updatedAt: -1 });

    res.status(200).json({ notes });
  } catch (error) {
    next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID." });
    }

    const updates = {};

    for (const field of ["title", "content"]) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (
      Object.hasOwn(updates, "title") &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({ message: "Note title is required." });
    }

    if (
      Object.hasOwn(updates, "content") &&
      typeof updates.content !== "string"
    ) {
      return res.status(400).json({ message: "Note content must be text." });
    }

    if (updates.title) updates.title = updates.title.trim();

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }

    const project = await getAccessibleProject(note.project, req.user._id);

    if (!project) {
      return res.status(403).json({ message: "Project access denied." });
    }

    const isAuthor = String(note.owner) === String(req.user._id);
    const isProjectOwner = String(project.owner) === String(req.user._id);

    if (!isAuthor && !isProjectOwner) {
      return res.status(403).json({
        message: "Only the note author or project owner can edit this note.",
      });
    }

    Object.assign(note, updates);
    await note.save();

    res.status(200).json({ message: "Note updated.", note });
  } catch (error) {
    next(error);
  }
};

const deleteNote = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID." });
    }

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }

    const project = await getAccessibleProject(note.project, req.user._id);

    if (!project) {
      return res.status(403).json({ message: "Project access denied." });
    }

    const isAuthor = String(note.owner) === String(req.user._id);
    const isProjectOwner = String(project.owner) === String(req.user._id);

    if (!isAuthor && !isProjectOwner) {
      return res.status(403).json({
        message: "Only the note author or project owner can delete this note.",
      });
    }

    await note.deleteOne();

    res.status(200).json({ message: "Note deleted." });
  } catch (error) {
    next(error);
  }
};

export { createNote, getNotes, updateNote, deleteNote };
