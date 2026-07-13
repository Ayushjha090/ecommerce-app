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

const withCategoryImageUrl = (category) => {
  const { parent, _count, ...categoryData } = category;

  return {
    ...categoryData,
    imageUrl: getPublicObjectUrl(category.imageKey),
    parentCategory: parent ?? null,
    totalProducts: _count?.products ?? 0,
  };
};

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

const findAll = async ({ page = 1, limit = 10 } = {}) => {
  const where = {
    deletedAt: null,
  };
  const skip = (page - 1) * limit;

  const [categories, total] = await prisma.$transaction([
    prisma.category.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            products: {
              where: {
                deletedAt: null,
              },
            },
          },
        },
      },
    }),
    prisma.category.count({ where }),
  ]);

  return {
    data: categories.map(withCategoryImageUrl),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getStats = async () => {
  const activeCategoryWhere = {
    deletedAt: null,
  };

  const [total, totalRootCategories, childCategories, emptyCategories] =
    await prisma.$transaction([
      prisma.category.count({ where: activeCategoryWhere }),
      prisma.category.count({
        where: {
          ...activeCategoryWhere,
          parentId: null,
        },
      }),
      prisma.category.count({
        where: {
          ...activeCategoryWhere,
          parentId: { not: null },
        },
      }),
      prisma.category.count({
        where: {
          ...activeCategoryWhere,
          products: {
            none: {
              deletedAt: null,
            },
          },
        },
      }),
    ]);

  return {
    total,
    totalRootCategories,
    childCategories,
    emptyCategories,
  };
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
  getStats,
  findById,
  createImageUploadUrl,
  create,
  update,
  deleteCategory,
};
