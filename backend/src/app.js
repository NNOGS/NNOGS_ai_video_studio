const express = require("express");
const cors = require("cors");

const app = express();

// Import routes
const healthRoutes = require("./routes/healthRoutes");
const projectRoutes = require("./routes/projectRoutes");

// Import error handler
const errorHandler = require("./middleware/errorHandler");

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/projects", projectRoutes);

// Centralized error handling (must remain last)
app.use(errorHandler);

module.exports = app;