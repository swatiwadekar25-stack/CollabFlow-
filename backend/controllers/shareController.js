import crypto from "crypto";
import mongoose from "mongoose";
import Project from "../models/Project.js";

const createShareLink = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.projectId)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    }).select("+shareToken");

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    if (!project.shareToken) {
      project.shareToken = crypto.randomBytes(32).toString("hex");
      await project.save();
    }

    res.status(200).json({
      message: "Public share link is ready.",
      shareToken: project.shareToken,
      sharePath: `/share/${project.shareToken}`,
    });
  } catch (error) {
    next(error);
  }
};

const revokeShareLink = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.projectId)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    }).select("+shareToken");

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    project.shareToken = null;
    await project.save();

    res.status(200).json({ message: "Public share link revoked." });
  } catch (error) {
    next(error);
  }
};

const getPublicProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({
      shareToken: req.params.token,
    })
      .select("+shareToken")
      .populate("owner", "name");

    if (!project) {
      return res.status(404).json({
        message: "This share link is invalid or has been revoked.",
      });
    }

    res.status(200).json({
      project: {
        id: project._id,
        title: project.title,
        description: project.description,
        technologies: project.technologies,
        status: project.status,
        githubUrl: project.githubUrl,
        liveUrl: project.liveUrl,
        readme: project.readme,
        owner: project.owner?.name || "Project owner",
        createdAt: project.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export { createShareLink, revokeShareLink, getPublicProject };
