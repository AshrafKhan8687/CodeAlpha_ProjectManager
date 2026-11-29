const express = require("express");
const Task = require("../models/Task");
const Project = require("../models/Project");
const Comment = require("../models/Comment");
const auth = require("../middleware/auth");
const { isProjectMember } = require("../utils/access");

const router = express.Router();

const STATUSES = ["todo", "doing", "done"];

// Task aur uska project load karke access check karta hai
async function getAccessibleTask(taskId, userId) {
    const task = await Task.findById(taskId);
    if (!task) return { error: { status: 404, message: "Task nahi mila" } };

    const project = await Project.findById(task.project);
    if (!project || !isProjectMember(project, userId)) {
        return { error: { status: 403, message: "Aap ko is task ka access nahi hai" } };
    }

    return { task, project };
}

// Project ke saare tasks
router.get("/project/:projectId", auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);
        if (!project) return res.status(404).json({ message: "Project nahi mila" });

        if (!isProjectMember(project, req.userId)) {
            return res.status(403).json({ message: "Aap ko is project ka access nahi hai" });
        }

        const tasks = await Task.find({ project: project._id })
            .populate("assignee", "name")
            .sort({ createdAt: 1 });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Naya task banana
router.post("/project/:projectId", auth, async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);
        if (!project) return res.status(404).json({ message: "Project nahi mila" });

        if (!isProjectMember(project, req.userId)) {
            return res.status(403).json({ message: "Aap ko is project ka access nahi hai" });
        }

        const title = (req.body.title || "").trim();
        if (!title) {
            return res.status(400).json({ message: "Task ka title zaroori hai" });
        }

        let assignee = null;
        if (req.body.assignee) {
            if (!isProjectMember(project, req.body.assignee)) {
                return res.status(400).json({ message: "Assignee is project ka member nahi hai" });
            }
            assignee = req.body.assignee;
        }

        const task = await Task.create({
            title,
            description: (req.body.description || "").trim(),
            project: project._id,
            assignee,
            createdBy: req.userId
        });
        await task.populate("assignee", "name");
        res.status(201).json(task);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Task update: title, description, status, assignee
router.put("/:id", auth, async (req, res) => {
    try {
        const result = await getAccessibleTask(req.params.id, req.userId);
        if (result.error) return res.status(result.error.status).json({ message: result.error.message });

        const { task, project } = result;
        const { title, description, status, assignee } = req.body;

        if (title !== undefined) {
            const cleanTitle = String(title).trim();
            if (!cleanTitle) return res.status(400).json({ message: "Title khali nahi ho sakta" });
            task.title = cleanTitle;
        }

        if (description !== undefined) {
            task.description = String(description).trim();
        }

        if (status !== undefined) {
            if (!STATUSES.includes(status)) {
                return res.status(400).json({ message: "Status sirf todo, doing ya done ho sakta hai" });
            }
            task.status = status;
        }

        if (assignee !== undefined) {
            if (!assignee) {
                task.assignee = null;
            } else {
                if (!isProjectMember(project, assignee)) {
                    return res.status(400).json({ message: "Assignee is project ka member nahi hai" });
                }
                task.assignee = assignee;
            }
        }

        await task.save();
        await task.populate("assignee", "name");
        res.json(task);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Task delete (sath mein comments bhi)
router.delete("/:id", auth, async (req, res) => {
    try {
        const result = await getAccessibleTask(req.params.id, req.userId);
        if (result.error) return res.status(result.error.status).json({ message: result.error.message });

        await Comment.deleteMany({ task: result.task._id });
        await result.task.deleteOne();
        res.json({ message: "Task delete ho gaya" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Task ke comments
router.get("/:id/comments", auth, async (req, res) => {
    try {
        const result = await getAccessibleTask(req.params.id, req.userId);
        if (result.error) return res.status(result.error.status).json({ message: result.error.message });

        const comments = await Comment.find({ task: result.task._id })
            .populate("author", "name")
            .sort({ createdAt: 1 });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Comment add karna
router.post("/:id/comments", auth, async (req, res) => {
    try {
        const result = await getAccessibleTask(req.params.id, req.userId);
        if (result.error) return res.status(result.error.status).json({ message: result.error.message });

        const text = (req.body.text || "").trim();
        if (!text) {
            return res.status(400).json({ message: "Comment khali nahi ho sakta" });
        }

        const comment = await Comment.create({
            task: result.task._id,
            author: req.userId,
            text
        });
        await comment.populate("author", "name");
        res.status(201).json(comment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
