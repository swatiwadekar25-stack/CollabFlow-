import mongoose from "mongoose";

const collaboratorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  description: {
    type: String,
    default: "",
    maxlength: 2000
  },
  technologies: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ["planning", "in-progress", "completed"],
    default: "planning"
  },
  githubUrl: { type: String, default: "" },
  liveUrl: { type: String, default: "" },
  collaborators: {
    type: [collaboratorSchema],
    default: []
  },
  readme: {
    type: String,
    default: "",
    maxlength: 100000
  },
  shareToken: {
    type: String,
    default: null,
    select: false
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  }
}, { timestamps: true });

projectSchema.index({ "collaborators.user": 1 });

export default mongoose.model("Project", projectSchema);
