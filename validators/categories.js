const Joi = require('joi');

const createCategorySchema = Joi.object({
    name: Joi.string().trim().min(3).max(65).required(),
    parentId: Joi.number().integer().positive().optional().allow(null),
})

const categoryParamSchema = Joi.object({
    id: Joi.string().trim().required()
})

module.exports = {
    createCategorySchema,
    categoryParamSchema
}