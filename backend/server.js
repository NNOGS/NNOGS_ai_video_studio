require("dotenv").config();

require("./src/models/projectModel");

const app = require("./src/app");

const PORT = process.env.PORT || 3001;

// Start server
app.listen(PORT, () => {
    console.log(`NNOGS AI Video Studio backend running at http://localhost:${PORT}`);
});