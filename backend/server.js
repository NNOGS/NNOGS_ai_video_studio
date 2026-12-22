
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "NNOGS AI Video Studio backend is running.",
        status: "healthy"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`NNOGS AI Video Studio backend running at http://localhost:${PORT}`);
});
