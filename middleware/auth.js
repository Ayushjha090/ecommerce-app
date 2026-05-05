const passport = require("passport");

const prisma = require("../services/prisma");
const { UnauthorizedError, ForbiddenError } = require("../utils/errors");
const { sanitizeUser } = require("../services/users");

const getBearerToken = (authorizationHeader = "") => {
  const [scheme, token] = authorizationHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
};

const authenticate = async (req, res, next) => {
  try {
    const token = getBearerToken(req.header("authorization"));

    if (!token) {
      throw new UnauthorizedError("authentication token is required");
    }

    const session = await prisma.session.findFirst({
      where: {
        token,
        deletedAt: null,
        expiresAt: {
          gt: new Date(),
        },
        user: {
          is: {
            isActive: true,
            deletedAt: null,
          },
        },
      },
      include: {
        user: true,
      },
    });

    if (!session) {
      throw new UnauthorizedError("invalid or expired authentication token");
    }

    req.session = session;
    req.user = sanitizeUser(session.user);
    next();
  } catch (error) {
    next(error);
  }
};

const userAuthenticate = passport.authenticate("jwt", { session: false });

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
  userAuthenticate,
  authorizeRoles,
};
