const Joi = require('joi');

const createCategorySchema = Joi.object({
    name: Joi.string().trim().min(3).max(65).required(),
    parentId: Joi.number().integer().positive().optional().allow(null),
})

const categoryParamSchema = Joi.object({
    id: Joi.number().integer().positive().required()
})

module.exports = {
    createCategorySchema,
    categoryParamSchema
}
