const Joi = require('joi');

const idSchema = Joi.number().integer().positive().required();

const createProductSchema = Joi.object({
    name: Joi.string().trim().min(3).max(100).required(),
    description: Joi.string().trim().max(2000).optional().allow(null, ''),
    price: Joi.number().positive().precision(2).required(),
    isActive: Joi.boolean().default(true),
    categoryId: Joi.number().integer().positive().required(),
    productImage: Joi.array()
        .items(Joi.string().uri().message('Each image must be a valid URL'))
        .min(1)
        .max(10)
        .optional(),
    quantity: Joi.number().integer().min(0).default(0),
    lowStockAlert: Joi.number().integer().min(1).default(10),
});

const updateProductSchema = Joi.object({
    name: Joi.string().trim().min(3).max(100).optional(),
    description: Joi.string().trim().max(2000).optional().allow(null, ''),
    price: Joi.number().positive().precision(2).optional(),
    isActive: Joi.boolean().optional(),
    categoryId: Joi.number().integer().positive().optional(),
    productImage: Joi.array()
        .items(
            Joi.string().uri().message('Each image must be a valid URL')
        )
        .min(1)
        .max(10)
        .optional(),
    quantity: Joi.number().integer().min(0).optional(),
    lowStockAlert: Joi.number().integer().min(1).optional(10),
}).min(1); // at least one field must be provided for update

const productParamsSchema = Joi.object({
    id: idSchema
});

const productQuerySchema = Joi.object({
    categoryId: Joi.number().integer().positive().optional(),
    isActive: Joi.boolean().optional(),
    minPrice: Joi.number().positive().precision(2).optional(),
    maxPrice: Joi.number().positive().precision(2).optional()
        .when('minPrice', {
            is: Joi.exist(),
            then: Joi.number().min(Joi.ref('minPrice'))
                .message('maxPrice must be greater than minPrice')
        }),
    page: Joi.number().integer().positive().default(1),
    limit: Joi.number().integer().positive().max(100).default(10),
});

module.exports = {
    createProductSchema,
    updateProductSchema,
    productParamsSchema,
    productQuerySchema
};