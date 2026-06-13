require('dotenv').config();

const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined) return defaultValue;
  return value === true || value === "true";
};

const parseList = (value) => {
  if (!value) return undefined;
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const config = {
  // Server Configuration
  port: process.env.PORT || 8000,
  nodeEnv: process.env.NODE_ENV || "development",
  // CORS Configuration
  allowedOrigins: parseList(process.env.ALLOWED_ORIGINS),
  allowedMethods: parseList(process.env.ALLOWED_METHODS),
  allowedHeaders: parseList(process.env.ALLOWED_HEADERS),
  allowedCredentials: parseBoolean(process.env.ALLOWED_CREDENTIALS),
  allowedMaxAge: Number.parseInt(process.env.ALLOWED_MAX_AGE || 3600),

  // Database Configuration
  dbHost: process.env.DB_HOST || "",
  dbPort: process.env.DB_PORT || "",
  dbUser: process.env.DB_USER || "",
  dbPassword: process.env.DB_PASSWORD || "",
  dbName: process.env.DB_NAME || "",

  // Password Hashing Configuration
  passwordHashLength: parseInt(process.env.PASSWORD_HASH_LENGTH || 32),
  passwordSaltLength: parseInt(process.env.PASSWORD_SALT_LENGTH || 16),
  passwordMemoryCost: parseInt(process.env.PASSWORD_MEMORY_COST || 4096),
  passwordParallelism: parseInt(process.env.PASSWORD_PARALLELISM || 1),
  passwordTimeCost: parseInt(process.env.PASSWORD_TIME_COST || 2),

  // Authentication
  jwtAlgorithm: process.env.JWT_ALGORITHM || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",

  // S3 Storage
  s3Region: process.env.S3_REGION || "us-east-1",
  s3Endpoint: process.env.S3_ENDPOINT || "",
  s3BucketName: process.env.S3_BUCKET_NAME || "",
  s3PublicBaseUrl: process.env.S3_PUBLIC_BASE_URL || "",
  s3ForcePathStyle: parseBoolean(process.env.S3_FORCE_PATH_STYLE),
  s3UploadUrlExpiresIn: Number.parseInt(
    process.env.S3_UPLOAD_URL_EXPIRES_IN || 300,
  ),
  s3AccessKey: process.env.S3_ACCESS_KEY_ID || "",
  s3SecretKey: process.env.S3_SECRET_ACCESS_KEY || "",
};

const requiredEnvVars = [
  "DB_HOST",
  "DB_PORT",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
  "PASSWORD_HASH_LENGTH",
  "PASSWORD_SALT_LENGTH",
  "JWT_ALGORITHM",
  "S3_REGION",
  "S3_BUCKET_NAME",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
];

if(config.nodeEnv === 'production') {
    requiredEnvVars.forEach((varName) => {
        if(!process.env[varName]) {
            throw new Error(`Missing required environment variable: ${varName}`)
        }
    });
}

module.exports = config;
