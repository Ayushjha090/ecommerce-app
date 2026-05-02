const errorHandler = require('./errorHandler');
const notFound = require('./notFound');
const requestLogger = require('./requestLogger');
const { authenticate, authorizeRoles } = require("./auth");
const validator = require("./validator");

module.exports = {
  authenticate,
  authorizeRoles,
  errorHandler,
  notFound,
  requestLogger,
  validator,
};
