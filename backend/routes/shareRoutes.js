import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  createShareLink,
  revokeShareLink,
  getPublicProject,
} from "../controllers/shareController.js";

const router = express.Router();

// Public route: no login required.
router.get("/:token", getPublicProject);

// Owner-only routes.
router.post("/projects/:projectId", protect, createShareLink);
router.delete("/projects/:projectId", protect, revokeShareLink);

export default router;
