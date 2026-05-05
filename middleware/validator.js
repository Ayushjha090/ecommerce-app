const logger = require('../services/logger');

/**
 * Validator Middleware
 * Validates request body, query params, and request params using Joi schemas
 * @param {Object} schemas - Object containing Joi schemas for body, query, and params
 * @param {import('joi').Schema} [schemas.body] - Joi schema for request body
 * @param {import('joi').Schema} [schemas.query] - Joi schema for query params
 * @param {import('joi').Schema} [schemas.params] - Joi schema for request params
 */
const validator = (schemas) => {
    return (req, res, next) => {
        const errors = [];

        // validate each part of the request if schema is provided
        const partsToValidate = ['body', 'query', 'params'];

        partsToValidate.forEach((part) => {
            if (!schemas[part]) return; // skip if no schema provided for this part

            const { error, value } = schemas[part].validate(req[part] || {}, {
                abortEarly: false,  // collect all errors, not just the first one
                stripUnknown: true, // remove fields not defined in schema
            });

            if (error) {
                error.details.forEach((detail) => {
                    errors.push({
                      part,
                      field: detail.context.key,
                      message: detail.message.replaceAll(/['"]/g, ""), // remove Joi quotes
                    });
                });
            } else {
                req[part] = value; // replace with sanitized value from Joi
            }
        });

        if (errors.length > 0) {
            logger.warn('Validation failed', {
                url: req.originalUrl || req.url,
                method: req.method,
                errors,
            });

            return res.status(400).json({
                error: true,
                message: 'Validation failed',
                errors,
            });
        }

        next();
    };
};

module.exports = validator;