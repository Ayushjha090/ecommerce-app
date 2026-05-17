const Joi = require('joi');

const createOrderSchema = Joi.object({
  addressId: Joi.number().integer().positive().required()
});

const orderParamSchema = Joi.object({
  orderId: Joi.number().integer().positive().required()
});

const orderQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid('CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED').required()
});

module.exports = {
  createOrderSchema,
  orderParamSchema,
  orderQuerySchema,
  updateOrderStatusSchema
};
