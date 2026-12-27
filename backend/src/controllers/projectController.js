const projectService = require("../services/projectService");
const { validateProjectInput } = require("../utils/projectValidation");

// Get all projects
function getAllProjects(req, res) {
    const projects = projectService.getAllProjects();

    res.status(200).json({
        success: true,
        count: projects.length,
        data: projects
    });
}

// Get one project
function getProjectById(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    const project = projectService.getProjectById(id);

    if (!project) {
        return res.status(404).json({
            success: false,
            message: "Project not found."
        });
    }

    res.status(200).json({
        success: true,
        data: project
    });
}

// Create a project
function createProject(req, res) {
    const validationError = validateProjectInput(req.body);

    if (validationError) {
        return res.status(400).json({
            success: false,
            message: validationError
        });
    }

    const project = projectService.createProject({
        ...req.body,
        title: req.body.title.trim(),
        prompt: req.body.prompt.trim()
    });

    res.status(201).json({
        success: true,
        message: "Project created successfully.",
        data: project
    });
}

// Update an existing project
function updateProject(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    const validationError = validateProjectInput(
        req.body,
        { partial: true }
    );

    if (validationError) {
        return res.status(400).json({
            success: false,
            message: validationError
        });
    }

    const existingProject = projectService.getProjectById(id);

    if (!existingProject) {
        return res.status(404).json({
            success: false,
            message: "Project not found."
        });
    }

    const updatedData = {
        title: req.body.title?.trim() ?? existingProject.title,
        prompt: req.body.prompt?.trim() ?? existingProject.prompt,
        aspect_ratio: req.body.aspect_ratio ?? existingProject.aspect_ratio,
        duration: req.body.duration ?? existingProject.duration,
        resolution: req.body.resolution ?? existingProject.resolution,
        model: req.body.model ?? existingProject.model,
        status: req.body.status ?? existingProject.status
    };

    const project = projectService.updateProject(id, updatedData);

    res.status(200).json({
        success: true,
        message: "Project updated successfully.",
        data: project
    });
}

// Delete a project
function deleteProject(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    const deleted = projectService.deleteProject(id);

    if (!deleted) {
        return res.status(404).json({
            success: false,
            message: "Project not found."
        });
    }

    res.status(200).json({
        success: true,
        message: "Project deleted successfully."
    });
}

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};