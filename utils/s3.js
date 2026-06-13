const {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const config = require("../config");

const s3Client = new S3Client({
  region: config.s3Region,
  endpoint: config.s3Endpoint || undefined,
  forcePathStyle: config.s3ForcePathStyle,
  credentials: {
    accessKeyId: config.s3AccessKey,
    secretAccessKey: config.s3SecretKey,
  },
});

const encodeS3Key = (key) => key.split("/").map(encodeURIComponent).join("/");

const getPublicObjectUrl = (key) => {
  if (!key) return null;

  const publicBaseUrl =
    config.s3PublicBaseUrl || `${config.s3Endpoint}/${config.s3BucketName}`;

  return `${publicBaseUrl.replace(/\/$/, "")}/${encodeS3Key(key)}`;
};

const createPresignedPutObjectUrl = async ({
  key,
  contentType,
  bucket = config.s3BucketName,
  expiresIn = config.s3UploadUrlExpiresIn,
}) => {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
};

const createPresignedGetObjectUrl = async ({
  key,
  bucket = config.s3BucketName,
  expiresIn = config.s3UploadUrlExpiresIn,
}) => {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
};

const headObject = async ({ key, bucket = config.s3BucketName }) => {
  const command = new HeadObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  return s3Client.send(command);
};

const objectExists = async ({ key, bucket = config.s3BucketName }) => {
  try {
    await headObject({ key, bucket });
    return true;
  } catch (error) {
    if (
      error?.name === "NotFound" ||
      error?.name === "NoSuchKey" ||
      error?.$metadata?.httpStatusCode === 404
    ) {
      return false;
    }

    throw error;
  }
};

const deleteObject = async ({ key, bucket = config.s3BucketName }) => {
  const command = new DeleteObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  return s3Client.send(command);
};

module.exports = {
  s3Client,
  getPublicObjectUrl,
  createPresignedPutObjectUrl,
  createPresignedGetObjectUrl,
  headObject,
  objectExists,
  deleteObject,
};
