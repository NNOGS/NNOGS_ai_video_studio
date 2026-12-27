const db = require("../config/database");

// Create the video projects table
db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        prompt TEXT NOT NULL,
        aspect_ratio TEXT NOT NULL DEFAULT '16:9',
        duration INTEGER NOT NULL DEFAULT 10 CHECK (duration > 0),
        resolution TEXT NOT NULL DEFAULT '1080p',
        model TEXT NOT NULL DEFAULT 'default',
        status TEXT NOT NULL DEFAULT 'draft'
            CHECK (status IN (
                'draft',
                'queued',
                'generating',
                'completed',
                'failed'
            )),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_projects_created_at
    ON projects(created_at);
`);

console.log("Video projects table initialized successfully.");

module.exports = db;