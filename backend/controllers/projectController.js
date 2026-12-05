import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";

const validId = mongoose.isValidObjectId;

const accessFilter = (userId) => ({
  $or: [
    { owner: userId },
    { "collaborators.user": userId }
  ]
});

const createProject = async (req, res, next) => {
  try {
    const { title, description, technologies, status, githubUrl, liveUrl } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Project title is required." });
    }

    if (technologies !== undefined &&
      (!Array.isArray(technologies) ||
       technologies.some(x => typeof x !== "string"))) {
      return res.status(400).json({
        message: "Technologies must be an array of strings."
      });
    }

    const project = await Project.create({
      title: title.trim(),
      description,
      technologies: technologies?.map(x => x.trim()),
      status,
      githubUrl,
      liveUrl,
      owner: req.user._id
    });

    return res.status(201).json({
      message: "Project created successfully.",
      project
    });
  } catch (error) {
    next(error);
  }
};

const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find(
      accessFilter(req.user._id)
    ).sort({ updatedAt: -1 });

    return res.json({ projects });
  } catch (error) {
    next(error);
  }
};

const getProjectById = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      ...accessFilter(req.user._id)
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    return res.json({ project });
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const allowed = [
      "title", "description", "technologies",
      "status", "githubUrl", "liveUrl"
    ];

    const updates = {};

    for (const field of allowed) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (updates.title !== undefined) {
      if (typeof updates.title !== "string" || !updates.title.trim()) {
        return res.status(400).json({
          message: "Project title is required."
        });
      }
      updates.title = updates.title.trim();
    }

    if (updates.technologies !== undefined &&
      (!Array.isArray(updates.technologies) ||
       updates.technologies.some(x => typeof x !== "string"))) {
      return res.status(400).json({
        message: "Technologies must be an array of strings."
      });
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you are not its owner."
      });
    }

    return res.json({
      message: "Project updated successfully.",
      project
    });
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you are not its owner."
      });
    }

    const Note = (await import("../models/Note.js")).default;
    const File = (await import("../models/File.js")).default;

    await Promise.all([
      Note.deleteMany({ project: project._id }),
      File.deleteMany({ project: project._id })
    ]);

    return res.json({ message: "Project deleted successfully." });
  } catch (error) {
    next(error);
  }
};

const addCollaborator = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const email = typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: "Enter a valid collaborator email."
      });
    }

    const project = await Project.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you are not its owner."
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "No registered user found with this email."
      });
    }

    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({
        message: "You already own this project."
      });
    }

    const exists = project.collaborators.some(
      c => c.email === email || String(c.user || "") === String(user._id)
    );

    if (exists) {
      return res.status(409).json({
        message: "User is already a collaborator."
      });
    }

    project.collaborators.push({
      user: user._id,
      email: user.email,
      name: user.name
    });

    await project.save();

    return res.status(201).json({
      message: "Collaborator added successfully.",
      project
    });
  } catch (error) {
    next(error);
  }
};

const removeCollaborator = async (req, res, next) => {
  try {
    const { id, userId } = req.params;

    if (!validId(id) || !validId(userId)) {
      return res.status(400).json({
        message: "Invalid project or user ID."
      });
    }

    const project = await Project.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or you are not its owner."
      });
    }

    const before = project.collaborators.length;

    project.collaborators = project.collaborators.filter(
      c => String(c.user || "") !== userId
    );

    if (before === project.collaborators.length) {
      return res.status(404).json({
        message: "Collaborator not found."
      });
    }

    await project.save();

    return res.json({
      message: "Collaborator removed.",
      project
    });
  } catch (error) {
    next(error);
  }
};

export {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addCollaborator,
  removeCollaborator
};
