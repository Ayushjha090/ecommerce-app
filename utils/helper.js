const { BadRequestError } = require("./errors");

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const assertRequired = (value, fieldName) => {
  if (value === undefined || value === null) {
    throw new BadRequestError(`${fieldName} is required`);
  }
};

const assertPositiveInteger = (value, fieldName) => {
  assertRequired(value, fieldName);

  if (!Number.isInteger(value) || value <= 0) {
    throw new BadRequestError(`${fieldName} must be a positive integer`);
  }
};

const assertNonNegativeInteger = (value, fieldName) => {
  assertRequired(value, fieldName);

  if (!Number.isInteger(value) || value < 0) {
    throw new BadRequestError(`${fieldName} must be a non-negative integer`);
  }
};

const assertNonEmptyString = (value, fieldName) => {
  assertRequired(value, fieldName);

  if (typeof value !== "string" || value.trim().length === 0) {
    throw new BadRequestError(`${fieldName} must be a non-empty string`);
  }
};

const assertBoolean = (value, fieldName) => {
  assertRequired(value, fieldName);

  if (typeof value !== "boolean") {
    throw new BadRequestError(`${fieldName} must be a boolean`);
  }
};

const assertArray = (value, fieldName) => {
  assertRequired(value, fieldName);

  if (!Array.isArray(value)) {
    throw new BadRequestError(`${fieldName} must be an array`);
  }
};

const assertObject = (value, fieldName) => {
  assertRequired(value, fieldName);

  if (typeof value !== "object" || Array.isArray(value)) {
    throw new BadRequestError(`${fieldName} must be an object`);
  }
};

const assertNonEmptyObject = (value, fieldName) => {
  assertObject(value, fieldName);

  const hasValue = Object.values(value).some((fieldValue) => {
    return fieldValue !== undefined;
  });

  if (!hasValue) {
    throw new BadRequestError(`${fieldName} must be a non-empty object`);
  }
};

const toNumber = (value) => {
  if (value === undefined) return undefined;

  if (typeof value !== "string") {
    throw new TypeError("Expected a string");
  }

  const trimmed = value.trim();

  if (trimmed === "") {
    return undefined;
  }

  const num = Number(trimmed);

  if (!Number.isFinite(num)) {
    throw new TypeError("Expected a valid number");
  }

  return num;
};

const toBoolean = (value) => {
  if (value === undefined) return undefined;

  if (typeof value !== "string") {
    throw new TypeError("Expected a string");
  }

  if (value.toLowerCase() === "true") return true;
  if (value.toLowerCase() === "false") return false;

  throw new TypeError("Expected 'true' or 'false'");
};

module.exports = {
  sanitizeUser,
  assertRequired,
  assertPositiveInteger,
  assertNonNegativeInteger,
  assertNonEmptyString,
  assertBoolean,
  assertArray,
  assertObject,
  assertNonEmptyObject,
  toNumber,
  toBoolean,
};
