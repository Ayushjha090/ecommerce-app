const argon2 = require('argon2');
const crypto = require('node:crypto');

const config = require('../config');

const hashPassword = async (plainPassword) => {
  // Generate a cryptographically secure random salt buffer
  const salt = crypto.randomBytes(config.passwordSaltLength);

  return await argon2.hash(plainPassword, {
    type: argon2.argon2id,
    hashLength: config.passwordHashLength,
    salt: salt,
    memoryCost: config.passwordMemoryCost,
    parallelism: config.passwordParallelism,
    timeCost: config.passwordTimeCost,
  });
};

const verifyPassword = async (plainPassword, hashedPassword) => {
  if (!hashedPassword) return false;
  
  try {
    // argon2 automatically extracts the salt and parameters from the hashed string
    return await argon2.verify(hashedPassword, plainPassword);
  } catch (err) {
    return false;
  }
};

module.exports = {
  hashPassword,
  verifyPassword,
};