import Project from "../models/Project.js";
import Note from "../models/Note.js";
import File from "../models/File.js";

const getDashboard = async (req, res, next) => {
  try {
    const userId = String(req.user._id);

    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { "collaborators.user": req.user._id },
      ],
    })
      .populate("owner", "name email")
      .populate("collaborators.user", "name email")
      .sort({ updatedAt: -1 });

    const projectIds = projects.map((project) => project._id);

    const [notes, files] = await Promise.all([
      Note.find({ project: { $in: projectIds } })
        .populate("owner", "name email")
        .populate("project", "title")
        .sort({ createdAt: -1 }),
      File.find({ project: { $in: projectIds } })
        .populate("owner", "name email")
        .populate("project", "title")
        .sort({ createdAt: -1 }),
    ]);

    const members = new Map();

    const addMember = (person) => {
      if (!person) return null;

      const id = String(person._id || person);
      if (!id || id === "undefined") return null;

      if (!members.has(id)) {
        members.set(id, {
          id,
          name: person.name || "Workspace member",
          email: person.email || "",
          notes: 0,
          files: 0,
          total: 0,
        });
      }

      return members.get(id);
    };

    for (const project of projects) {
      addMember(project.owner);

      for (const collaborator of project.collaborators || []) {
        addMember(collaborator.user || {
          _id: collaborator.email,
          name: collaborator.name,
          email: collaborator.email,
        });
      }
    }

    for (const note of notes) {
      const member = addMember(note.owner);
      if (member) {
        member.notes += 1;
        member.total += 1;
      }
    }

    for (const file of files) {
      const member = addMember(file.owner);
      if (member) {
        member.files += 1;
        member.total += 1;
      }
    }

    const activities = [
      ...notes.map((note) => ({
        id: `note-${note._id}`,
        type: "Note",
        title: note.title,
        project: note.project?.title || "Project",
        member: note.owner?.name || "Unknown member",
        date: note.createdAt,
      })),
      ...files.map((file) => ({
        id: `file-${file._id}`,
        type: "File",
        title: file.originalName,
        project: file.project?.title || "Project",
        member: file.owner?.name || "Unknown member",
        date: file.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    const ownedProjects = projects.filter(
      (project) => String(project.owner?._id || project.owner) === userId
    ).length;

    res.status(200).json({
      summary: {
        totalProjects: projects.length,
        ownedProjects,
        joinedProjects: projects.length - ownedProjects,
        totalNotes: notes.length,
        totalFiles: files.length,
        totalMembers: members.size,
      },
      contributions: [...members.values()].sort(
        (a, b) => b.total - a.total
      ),
      activities,
    });
  } catch (error) {
    next(error);
  }
};

export { getDashboard };
