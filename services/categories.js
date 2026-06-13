const path = require("path");
const { randomUUID } = require("crypto");
const prisma = require("./prisma");
const {
  ConflictError,
  BadRequestError,
  NotFoundError,
} = require("../utils/errors");
const config = require("../config");
const {
  createPresignedPutObjectUrl,
  getPublicObjectUrl,
  objectExists,
} = require("../utils/s3");
const { ALLOWED_IMAGE_CONTENT_TYPES } = require("../utils/constants");

const withCategoryImageUrl = (category) => ({
  ...category,
  imageUrl: getPublicObjectUrl(category.imageKey),
});

const buildCategoryImageKey = (fileName) => {
  const extension = path.extname(fileName).toLowerCase();
  return `categories/${randomUUID()}${extension}`;
};

const createImageUploadUrl = async ({ fileName, contentType }) => {
  if (!fileName) {
    throw new BadRequestError("file name is required");
  }
  if (!ALLOWED_IMAGE_CONTENT_TYPES.has(contentType)) {
    throw new BadRequestError("unsupported image content type");
  }

  const imageKey = buildCategoryImageKey(fileName);
  const expiresIn = config.s3UploadUrlExpiresIn;
  const uploadUrl = await createPresignedPutObjectUrl({
    key: imageKey,
    contentType,
    expiresIn,
  });

  return {
    uploadUrl,
    imageKey,
    imageUrl: getPublicObjectUrl(imageKey),
    expiresIn,
  };
};

const ensureCategoryImageExists = async (imageKey) => {
  if (!imageKey) return;

  const exists = await objectExists({ key: imageKey });
  if (!exists) {
    throw new BadRequestError("category image not found");
  }
};

const findAll = async () => {
  const categories = await prisma.category.findMany({
    where: {
      deletedAt: null,
    },
  });

  return categories.map(withCategoryImageUrl);
};

const findById = async (id) => {
  if (!id) {
    throw new BadRequestError("category id is required");
  }
  const category = await prisma.category.findFirst({
    where: {
      id: Number.parseInt(id),
      deletedAt: null,
    },
  });
  if (!category) {
    throw new NotFoundError("category not found");
  }

  return withCategoryImageUrl(category);
};

const create = async ({ name, parentId, description, imageKey }) => {
  if (!name) {
    throw new BadRequestError("category name is required");
  }
  const existingCategory = await prisma.category.findFirst({
    where: {
      name: name,
      deletedAt: null,
    },
  });
  if (existingCategory !== null) {
    throw new ConflictError(`category ${name} already exists`);
  }
  await ensureCategoryImageExists(imageKey);

  const newCategory = await prisma.category.create({
    data: {
      name: name,
      parentId: parentId ?? null,
      description: description || null,
      imageKey: imageKey || null,
    },
  });

  return withCategoryImageUrl(newCategory);
};

const update = async ({ id, name, parentId, description, imageKey }) => {
  if (!id) {
    throw new BadRequestError("category id is required");
  }
  if (!name) {
    throw new BadRequestError("category name is required");
  }
  const category = await prisma.category.findFirst({
    where: {
      id: Number.parseInt(id),
      deletedAt: null,
    },
  });
  if (!category) {
    throw new NotFoundError("category not found");
  }
  await ensureCategoryImageExists(imageKey);

  const updatedCategory = await prisma.category.update({
    where: {
      id: Number.parseInt(id),
    },
    data: {
      name: name,
      parentId: parentId ?? null,
      description: description || null,
      imageKey: imageKey || null,
    },
  });

  return withCategoryImageUrl(updatedCategory);
};

const deleteCategory = async ({ id }) => {
  if (!id) {
    throw new BadRequestError("category id is required");
  }
  const existingCategory = await prisma.category.findFirst({
    where: {
      id: Number.parseInt(id),
      deletedAt: null,
    },
  });
  if (!existingCategory) {
    throw new NotFoundError("category not found");
  }
  await prisma.category.update({
    where: {
      id: Number.parseInt(id),
    },
    data: {
      deletedAt: new Date(),
    },
  });
};

module.exports = {
  findAll,
  findById,
  createImageUploadUrl,
  create,
  update,
  deleteCategory,
};
