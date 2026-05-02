const { randomBytes } = require("node:crypto");

const generateSessionToken = () => randomBytes(48).toString("hex");

module.exports = {
  generateSessionToken,
};
