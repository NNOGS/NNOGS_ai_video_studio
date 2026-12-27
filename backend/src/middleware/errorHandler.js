function errorHandler(err, req, res, next) {
    console.error(err);

    // Handle invalid JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body."
        });
    }

    // Handle SQLite constraint errors
    if (
        err.code &&
        err.code.startsWith("SQLITE_CONSTRAINT")
    ) {
        return res.status(400).json({
            success: false,
            message: "The project data violates a database constraint."
        });
    }

    // Handle unexpected server errors
    res.status(500).json({
        success: false,
        message: "An unexpected server error occurred."
    });
}

module.exports = errorHandler;