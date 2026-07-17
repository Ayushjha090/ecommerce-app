const Joi = require('joi');

const allowedImageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

const getPathExtension = (pathname) => {
    const fileName = pathname.split("/").pop() || "";
    const extensionIndex = fileName.lastIndexOf(".");

    return extensionIndex > 0 ? fileName.slice(extensionIndex).toLowerCase() : "";
};

const imageUrlSchema = Joi.string()
    .trim()
    .max(2000)
    .custom((value, helpers) => {
        if (!value) return value;

        try {
            const url = new URL(value);
            const extension = getPathExtension(url.pathname);

            if (!["http:", "https:"].includes(url.protocol)) {
                return helpers.error("any.invalid");
            }

            if (extension && !allowedImageExtensions.has(extension)) {
                return helpers.error("any.invalid");
            }

            return value;
        } catch (error) {
            return helpers.error("any.invalid");
        }
    }, "image URL validation")
    .messages({
        "any.invalid": "imageUrl must be an http(s) image URL",
    });

const createCategorySchema = Joi.object({
    name: Joi.string().trim().min(3).max(65).required(),
    description: Joi.string().trim().max(2000).optional().allow(null, ""),
    imageUrl: imageUrlSchema.optional().allow(null, ""),
    status: Joi.string().valid("ACTIVE", "INACTIVE", "DRAFT").default("DRAFT"),
    parentId: Joi.number().integer().positive().optional().allow(null),
})

const categoryParamSchema = Joi.object({
    id: Joi.number().integer().positive().required()
})

const categoryListQuerySchema = Joi.object({
    status: Joi.string().valid("ACTIVE", "INACTIVE", "DRAFT").optional(),
    page: Joi.number().integer().positive().default(1),
    limit: Joi.number().integer().positive().max(100).default(10),
})

module.exports = {
    createCategorySchema,
    categoryParamSchema,
    categoryListQuerySchema
}
