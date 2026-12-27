const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// Define the database directory
const databaseDirectory = path.join(__dirname, "../../data");

// Create the directory if it does not exist
fs.mkdirSync(databaseDirectory, { recursive: true });

// Define the database file
const databasePath = path.join(databaseDirectory, "studio.db");

// Connect to SQLite
const db = new Database(databasePath);

// Enable database optimizations and constraints
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

console.log("SQLite database connected successfully.");

module.exports = db;