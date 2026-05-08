const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const config = require("../config");
const prisma = require("../services/prisma");
const { sanitizeUser } = require("../utils/helper");
const { UnauthorizedError, ForbiddenError } = require("../utils/errors");

const PATH_TO_KEY = path.join(__dirname, "..", "certs", "public.pem");
const PUB_KEY = fs.readFileSync(PATH_TO_KEY, "utf8");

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

    let payload;
    try {
      payload = jwt.verify(token, PUB_KEY, {
        algorithms: [config.jwtAlgorithm],
      });
    } catch (error) {
      throw new UnauthorizedError("invalid or expired authentication token");
    }

    if (!payload.id || !payload.jti) {
      throw new UnauthorizedError("invalid or expired authentication token");
    }

    const session = await prisma.session.findFirst({
      where: {
        token: payload.jti,
        deletedAt: null,
        expiresAt: {
          gt: new Date(),
        },
        user: {
          is: {
            id: payload.id,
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
    return next();
  } catch (error) {
    return next(error);
  }
};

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
