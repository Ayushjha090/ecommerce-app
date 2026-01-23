require('dotenv').config();

const config = {
  // Server Configuration
  port: process.env.PORT || 8000,
  nodeEnv: process.env.NODE_ENV || "development",
};

const requiredEnvVars = []

if(config.nodeEnv === 'production') {
    requiredEnvVars.forEach((varName) => {
        if(!process.env[varName]) {
            throw new Error(`Missing required environment variable: ${varName}`)
        }
    });
}

module.exports = config;