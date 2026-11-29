const express = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");
const Comment = require("../models/Comment");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { isProjectMember, isProjectOwner } = require("../utils/access");

const router = express.Router();

// Projects jin ka main owner ya member hoon
router.get("/", auth, async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [{ owner: req.userId }, { members: req.userId }]
        }).sort({ createdAt: -1 });
        res.json(projects);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Naya project banana
router.post("/", auth, async (req, res) => {
    try {
        const name = (req.body.name || "").trim();
        if (!name) {
            return res.status(400).json({ message: "Project ka naam zaroori hai" });
        }

        const project = await Project.create({
            name,
            description: (req.body.description || "").trim(),
            owner: req.userId,
            members: []
        });
        res.status(201).json(project);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Project ki details aur members (sirf member dekh sakta hai)
router.get("/:id", auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: "Project nahi mila" });

        if (!isProjectMember(project, req.userId)) {
            return res.status(403).json({ message: "Aap ko is project ka access nahi hai" });
        }

        await project.populate("owner", "name email");
        await project.populate("members", "name email");
        res.json(project);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Member add karna (sirf owner)
router.post("/:id/members", auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: "Project nahi mila" });

        if (!isProjectOwner(project, req.userId)) {
            return res.status(403).json({ message: "Sirf owner members add kar sakta hai" });
        }

        const email = (req.body.email || "").toLowerCase().trim();
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "Is email se koi user nahi mila" });
        }

        if (isProjectMember(project, user._id)) {
            return res.status(400).json({ message: "Ye user pehle se project mein hai" });
        }

        project.members.push(user._id);
        await project.save();
        res.json({ message: "Member add ho gaya" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Project delete karna (sirf owner), sath mein tasks aur comments bhi
router.delete("/:id", auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: "Project nahi mila" });

        if (!isProjectOwner(project, req.userId)) {
            return res.status(403).json({ message: "Sirf owner project delete kar sakta hai" });
        }

        const taskIds = (await Task.find({ project: project._id }).select("_id")).map(t => t._id);
        await Comment.deleteMany({ task: { $in: taskIds } });
        await Task.deleteMany({ project: project._id });
        await project.deleteOne();

        res.json({ message: "Project delete ho gaya" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
