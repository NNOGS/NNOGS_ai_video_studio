const db = require("../models/projectModel");

// Retrieve all projects
function getAllProjects() {
    return db.prepare(`
        SELECT * FROM projects
        ORDER BY created_at DESC, id DESC
    `).all();
}

// Retrieve one project by ID
function getProjectById(id) {
    return db.prepare(`
        SELECT * FROM projects
        WHERE id = ?
    `).get(id);
}

// Create a new project
function createProject(project) {
    const {
        title,
        prompt,
        aspect_ratio = "16:9",
        duration = 10,
        resolution = "1080p",
        model = "default",
        status = "draft"
    } = project;

    const result = db.prepare(`
        INSERT INTO projects (
            title,
            prompt,
            aspect_ratio,
            duration,
            resolution,
            model,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
        title,
        prompt,
        aspect_ratio,
        duration,
        resolution,
        model,
        status
    );

    return getProjectById(result.lastInsertRowid);
}

// Update an existing project
function updateProject(id, project) {
    const {
        title,
        prompt,
        aspect_ratio,
        duration,
        resolution,
        model,
        status
    } = project;

    const result = db.prepare(`
        UPDATE projects
        SET
            title = ?,
            prompt = ?,
            aspect_ratio = ?,
            duration = ?,
            resolution = ?,
            model = ?,
            status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(
        title,
        prompt,
        aspect_ratio,
        duration,
        resolution,
        model,
        status,
        id
    );

    return result.changes > 0 ? getProjectById(id) : null;
}

// Delete a project
function deleteProject(id) {
    const result = db.prepare(`
        DELETE FROM projects
        WHERE id = ?
    `).run(id);

    return result.changes > 0;
}

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};