require('dotenv').config();

const config = {
  // Server Configuration
  port: process.env.PORT || 8000,
  nodeEnv: process.env.NODE_ENV || "development",
  // CORS Configuration
  allowedOrigins: process.env.ALLOWED_ORIGINS || "",
  allowedMethods: process.env.ALLOWED_METHODS || "",
  allowedHeaders: process.env.ALLOWED_HEADERS || "",
  allowedCredentials: process.env.ALLOWED_CREDENTIALS || false,
  allowedMaxAge: process.env.ALLOWED_MAX_AGE || 3600,

  // Database Configuration
  dbHost: process.env.DB_HOST || "",
  dbPort: process.env.DB_PORT || "",
  dbUser: process.env.DB_USER || "",
  dbPassword: process.env.DB_PASSWORD || "",
  dbName: process.env.DB_NAME || "",
};

const requiredEnvVars = [
  "DB_HOST",
  "DB_PORT",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
];

if(config.nodeEnv === 'production') {
    requiredEnvVars.forEach((varName) => {
        if(!process.env[varName]) {
            throw new Error(`Missing required environment variable: ${varName}`)
        }
    });
}

module.exports = config;
