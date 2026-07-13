const Joi = require('joi');

const createCategorySchema = Joi.object({
    name: Joi.string().trim().min(3).max(65).required(),
    description: Joi.string().trim().max(2000).optional().allow(null, ""),
    imageKey: Joi.string().trim().max(500).optional().allow(null, ""),
    parentId: Joi.number().integer().positive().optional().allow(null),
})

const categoryImageUploadSchema = Joi.object({
    fileName: Joi.string().trim().max(255).required(),
    contentType: Joi.string().valid("image/jpeg", "image/png", "image/webp", "image/gif").required(),
})

const categoryParamSchema = Joi.object({
    id: Joi.number().integer().positive().required()
})

const categoryListQuerySchema = Joi.object({
    page: Joi.number().integer().positive().default(1),
    limit: Joi.number().integer().positive().max(100).default(10),
})

module.exports = {
    createCategorySchema,
    categoryImageUploadSchema,
    categoryParamSchema,
    categoryListQuerySchema
}
