function getHealth(req, res) {
    res.status(200).json({
        success: true,
        message: "NNOGS AI Video Studio backend is running.",
        status: "healthy"
    });
}

module.exports = {
    getHealth
};