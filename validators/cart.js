const Joi = require('joi');

const addItemSchema = Joi.object({
  productId: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().positive().min(1).required()
});

const updateItemSchema = Joi.object({
  quantity: Joi.number().integer().min(0).required()
});

const cartItemParamSchema = Joi.object({
  itemId: Joi.number().integer().positive().required()
});

module.exports = {
  addItemSchema,
  updateItemSchema,
  cartItemParamSchema
};
