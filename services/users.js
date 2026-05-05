const jwt = require("jsonwebtoken");

const prisma = require("./prisma");
const {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
} = require("../utils/errors");
const { hashPassword, verifyPassword } = require("../utils/password");
const { generateSessionToken } = require("../utils/sessionToken")

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const findUserByEmail = async (email) => prisma.user.findUnique({
  where: { email, deletedAt: null },
});

const ensureEmailIsAvailable = async (email) => {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new ConflictError("user with this email already exists");
  }
};

const createUser = async ({
  name,
  email,
  password,
  role,
}) => {
  if (!role) {
    throw new BadRequestError("user role is required");
  }

  await ensureEmailIsAvailable(email);
  const hashedPassword = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role,
    },
  });

  return sanitizeUser(user);
};

const signupCustomer = async ({ name, email, password }) => createUser({
  name,
  email,
  password,
  role: "CUSTOMER",
});

const createAdmin = async ({ name, email, password }) => createUser({
  name,
  email,
  password,
  role: "ADMIN",
});

const login = async ({
  email,
  password,
  ipAddress,
  userAgent,
}) => {
  const user = await findUserByEmail(email);

  if (
    !user ||
    user.deletedAt ||
    !user.isActive ||
    !verifyPassword(password, user.password)
  ) {
    throw new UnauthorizedError("invalid email or password");
  }

  const {token, jti} = generateSessionToken(user);

  const decodedToken = jwt.decode(token);
  const tokenExpiryDate = new Date(decodedToken.exp * 1000);

  await prisma.session.create({
    data: {
      userId: user.id,
      token: jti,
      ipAddress,
      userAgent,
      expiresAt: tokenExpiryDate,
    },
  });

  return {
    user: sanitizeUser(user),
    token,
    expiresAt: tokenExpiryDate,
  };
};

const me = async (user) => {
  if (!user) {
    throw new UnauthorizedError("authentication failed");
  }
  const foundUser = await prisma.user.findUnique({
    where: { id: user.id, deletedAt: null, isActive: true },
  });

  if(!foundUser) {
    throw new UnauthorizedError("authentication failed")
  }

  return sanitizeUser(foundUser)
}

module.exports = {
  signupCustomer,
  createAdmin,
  login,
  sanitizeUser,
  me,
};
