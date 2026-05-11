const Joi = require('joi');

const createAddressSchema = Joi.object({
  fullName: Joi.string().trim().required(),
  phone: Joi.string().trim().required(),
  line1: Joi.string().trim().required(),
  line2: Joi.string().trim().allow(null, ''),
  city: Joi.string().trim().required(),
  state: Joi.string().trim().required(),
  pincode: Joi.string().trim().required(),
  country: Joi.string().trim().default('India'),
  isDefault: Joi.boolean().default(false)
});

const updateAddressSchema = Joi.object({
  fullName: Joi.string().trim(),
  phone: Joi.string().trim(),
  line1: Joi.string().trim(),
  line2: Joi.string().trim().allow(null, ''),
  city: Joi.string().trim(),
  state: Joi.string().trim(),
  pincode: Joi.string().trim(),
  country: Joi.string().trim(),
  isDefault: Joi.boolean()
}).min(1);

const addressParamSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});

module.exports = {
  createAddressSchema,
  updateAddressSchema,
  addressParamSchema
};
