const prisma = require("./prisma");
const {
  ConflictError,
  BadRequestError,
  NotFoundError,
} = require("../utils/errors");

const ACTIVE_STATUS = "ACTIVE";
const DEFAULT_STATUS = "DRAFT";

const normalizeNullableString = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const normalizedValue = String(value).trim();
  return normalizedValue || null;
};

const withCategoryResponse = (category) => {
  const { parent, _count, ...categoryData } = category;

  return {
    ...categoryData,
    imageUrl: category.imageUrl ?? null,
    parentCategory: parent ?? null,
    totalProducts: _count?.products ?? 0,
  };
};

const ensureParentCategoryCanBeUsed = async (parentId, currentCategoryId) => {
  if (!parentId) return;

  const parsedParentId = Number.parseInt(parentId);
  if (currentCategoryId && parsedParentId === Number.parseInt(currentCategoryId)) {
    throw new BadRequestError("category cannot be its own parent");
  }

  const parentCategory = await prisma.category.findFirst({
    where: {
      id: parsedParentId,
      deletedAt: null,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!parentCategory) {
    throw new NotFoundError("parent category not found");
  }

  if (parentCategory.status !== ACTIVE_STATUS) {
    throw new BadRequestError("parent category must be active");
  }
};

const ensureCategoryCanMoveAwayFromActive = async (categoryId) => {
  const [activeProductsCount, activeChildrenCount] = await prisma.$transaction([
    prisma.product.count({
      where: {
        categoryId,
        deletedAt: null,
        isActive: true,
      },
    }),
    prisma.category.count({
      where: {
        parentId: categoryId,
        deletedAt: null,
        status: ACTIVE_STATUS,
      },
    }),
  ]);

  if (activeProductsCount > 0) {
    throw new BadRequestError("category has active products and cannot be deactivated");
  }

  if (activeChildrenCount > 0) {
    throw new BadRequestError("category has active child categories and cannot be deactivated");
  }
};

const findAll = async ({ page = 1, limit = 10, status } = {}) => {
  const where = {
    deletedAt: null,
    ...(status ? { status } : {}),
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
            status: true,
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
    data: categories.map(withCategoryResponse),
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

  const [total, totalRootCategories, childCategories, emptyCategories, activeCategories, inactiveCategories, draftCategories] =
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
      prisma.category.count({
        where: {
          ...activeCategoryWhere,
          status: "ACTIVE",
        },
      }),
      prisma.category.count({
        where: {
          ...activeCategoryWhere,
          status: "INACTIVE",
        },
      }),
      prisma.category.count({
        where: {
          ...activeCategoryWhere,
          status: "DRAFT",
        },
      }),
    ]);

  return {
    total,
    totalRootCategories,
    childCategories,
    emptyCategories,
    activeCategories,
    inactiveCategories,
    draftCategories,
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
    include: {
      parent: {
        select: {
          id: true,
          name: true,
          status: true,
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
  });
  if (!category) {
    throw new NotFoundError("category not found");
  }

  return withCategoryResponse(category);
};

const create = async ({ name, parentId, description, imageUrl, status }) => {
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
  await ensureParentCategoryCanBeUsed(parentId);

  const newCategory = await prisma.category.create({
    data: {
      name: name,
      parentId: parentId ?? null,
      description: description || null,
      imageUrl: normalizeNullableString(imageUrl) ?? null,
      status: status || DEFAULT_STATUS,
    },
  });

  return withCategoryResponse(newCategory);
};

const update = async ({ id, name, parentId, description, imageUrl, status }) => {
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
  await ensureParentCategoryCanBeUsed(parentId, id);

  if (category.status === ACTIVE_STATUS && status && status !== ACTIVE_STATUS) {
    await ensureCategoryCanMoveAwayFromActive(category.id);
  }

  if (status === ACTIVE_STATUS && parentId) {
    await ensureParentCategoryCanBeUsed(parentId, id);
  }

  const updatedCategory = await prisma.category.update({
    where: {
      id: Number.parseInt(id),
    },
    data: {
      name: name,
      parentId: parentId ?? null,
      description: description || null,
      imageUrl: normalizeNullableString(imageUrl) ?? null,
      status: status || category.status,
    },
  });

  return withCategoryResponse(updatedCategory);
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
  create,
  update,
  deleteCategory,
};
