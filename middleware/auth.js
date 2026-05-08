const passport = require("passport");

const { UnauthorizedError, ForbiddenError } = require("../utils/errors");

const authenticate = passport.authenticate("jwt", { session: false });

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new UnauthorizedError("authentication is required"));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new ForbiddenError("you do not have permission to perform this action"));
  }

  next();
};

module.exports = {
  authenticate,
  authorizeRoles,
};
