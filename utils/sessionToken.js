const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const crypto = require("node:crypto");

const config = require("../config")

const pathToKey = path.join(__dirname, "..", "certs", "private.pem");
const PRIV_KEY = fs.readFileSync(pathToKey, "utf8");

const generateSessionToken = (user) => {
  const jti = crypto.randomUUID();

  const token =  jwt.sign(
    { id: user.id, role: user.role },
    PRIV_KEY,
    { 
      expiresIn: config.jwtExpiresIn,
      algorithm: config.jwtAlgorithm,
      jwtid: jti
    }
  );

  return {token, jti}
};

module.exports = {
  generateSessionToken,
};
