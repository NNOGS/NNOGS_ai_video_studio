const allowedFields = [
    "title",
    "prompt",
    "aspect_ratio",
    "duration",
    "resolution",
    "model",
    "status"
];

const allowedStatuses = [
    "draft",
    "queued",
    "generating",
    "completed",
    "failed"
];

function validateProjectInput(input, { partial = false } = {}) {
    if (
        !input ||
        typeof input !== "object" ||
        Array.isArray(input)
    ) {
        return "Request body must be a valid JSON object.";
    }

    const fields = Object.keys(input);

    // Reject unsupported fields
    const unknownFields = fields.filter(
        field => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
        return `Unsupported project fields: ${unknownFields.join(", ")}.`;
    }

    if (partial && fields.length === 0) {
        return "At least one project field must be provided.";
    }

    // Required fields when creating a project
    if (!partial) {
        if (!fields.includes("title")) {
            return "Project title is required.";
        }

        if (!fields.includes("prompt")) {
            return "Project prompt is required.";
        }
    }

    // Validate title
    if (fields.includes("title")) {
        const { title } = input;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 120
        ) {
            return "Title must be a non-empty string of at most 120 characters.";
        }
    }

    // Validate prompt
    if (fields.includes("prompt")) {
        const { prompt } = input;

        if (
            typeof prompt !== "string" ||
            !prompt.trim() ||
            prompt.trim().length > 5000
        ) {
            return "Prompt must be a non-empty string of at most 5000 characters.";
        }
    }

    // Validate aspect ratio
    if (fields.includes("aspect_ratio")) {
        const { aspect_ratio } = input;

        if (
            typeof aspect_ratio !== "string" ||
            !aspect_ratio.trim() ||
            aspect_ratio.length > 20
        ) {
            return "Aspect ratio must be a valid text value.";
        }
    }

    // Validate duration
    if (fields.includes("duration")) {
        const { duration } = input;

        if (
            !Number.isInteger(duration) ||
            duration <= 0
        ) {
            return "Duration must be a positive whole number.";
        }
    }

    // Validate resolution
    if (fields.includes("resolution")) {
        const { resolution } = input;

        if (
            typeof resolution !== "string" ||
            !resolution.trim() ||
            resolution.length > 20
        ) {
            return "Resolution must be a valid text value.";
        }
    }

    // Validate AI model
    if (fields.includes("model")) {
        const { model } = input;

        if (
            typeof model !== "string" ||
            !model.trim() ||
            model.length > 100
        ) {
            return "Model must be a valid text value.";
        }
    }

    // Validate project status
    if (fields.includes("status")) {
        if (!allowedStatuses.includes(input.status)) {
            return "Invalid project status.";
        }
    }

    return null;
}

module.exports = {
    validateProjectInput
};