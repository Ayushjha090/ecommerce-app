const prisma = require("./prisma");
const {
  ConflictError,
  BadRequestError,
  NotFoundError,
} = require("../utils/errors");

const ACTIVE_CATEGORY_STATUS = "ACTIVE";

const productListInclude = {
  images: {
    where: { isPrimary: true },
    take: 1,
  },
  category: {
    select: { name: true },
  },
};

const ensureCategoryCanBeAssignedToProduct = async (client, categoryId) => {
  const category = await client.category.findFirst({
    where: {
      id: categoryId,
      deletedAt: null,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!category) {
    throw new NotFoundError("category not found");
  }

  if (category.status !== ACTIVE_CATEGORY_STATUS) {
    throw new BadRequestError("product category must be active");
  }
};

const buildProductListWhere = ({
  categoryId,
  isActive = true,
  minPrice,
  maxPrice,
}) => ({
  deletedAt: null,
  ...(isActive === undefined ? {} : { isActive }),
  ...(categoryId === undefined ? {} : { categoryId }),
  ...((minPrice !== undefined || maxPrice !== undefined)
    ? {
        price: {
          ...(minPrice === undefined ? {} : { gte: minPrice }),
          ...(maxPrice === undefined ? {} : { lte: maxPrice }),
        },
      }
    : {}),
});

const findAll = async ({
  categoryId,
  isActive = true,
  minPrice,
  maxPrice,
  page = 1,
  limit = 10,
} = {}) => {
  const where = buildProductListWhere({
    categoryId,
    isActive,
    minPrice,
    maxPrice,
  });
  const skip = (page - 1) * limit;

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: productListInclude,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data: products,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const findById = async ({ id }) => {
  if (!id) {
    throw new BadRequestError("product id is required");
  }
  const product = await prisma.product.findUnique({
    where: { id: id, deletedAt: null },
    include: {
      images: {
        where: { isPrimary: true },
        select: { url: true },
      },
      category: {
        select: { id: true, name: true },
      },
    },
  });
  if (!product) {
    throw new NotFoundError("product not found");
  }
  return { ...product };
};

const create = async ({
  name,
  description,
  price,
  isActive,
  categoryId,
  productImage,
  quantity, // initial stock quantity
  lowStockAlert, // optional, has default in schema
}) => {
  const existingProductWithSameName = await prisma.product.findFirst({
    where: {
      name: name,
      deletedAt: null,
    },
  });
  if (existingProductWithSameName) {
    throw new ConflictError("product with same name already exists");
  }

  await ensureCategoryCanBeAssignedToProduct(prisma, categoryId);

  return prisma.$transaction(async (tx) => {
    // 1. create product
    const newProduct = await tx.product.create({
      data: {
        name,
        description: description ?? null,
        price: Number.parseFloat(price),
        isActive: !!isActive,
        categoryId,
      },
    });

    // 2. create images if provided
    if (Array.isArray(productImage) && productImage.length > 0) {
      await tx.productImage.createMany({
        data: productImage.map((url, index) => ({
          url,
          isPrimary: index === 0,
          productId: newProduct.id,
        })),
      });
    }

    // 3. create inventory record for the product
    const inventory = await tx.inventory.create({
      data: {
        productId: newProduct.id,
        quantity: quantity ?? 0,
        lowStockAlert: lowStockAlert ?? 10,
      },
    });

    // 4. if initial quantity is provided, record it as a stock movement
    if (quantity && quantity > 0) {
      await tx.stockMovement.create({
        data: {
          inventoryId: inventory.id,
          type: "PURCHASE",
          quantity: quantity,
          note: "Initial stock on product creation",
        },
      });
    }

    // 5. return product with images and inventory
    return tx.product.findUnique({
      where: { id: newProduct.id },
      include: {
        images: true,
        inventory: true,
      },
    });
  });
};

const ensureProductExists = async (tx, id) => {
  const existing = await tx.product.findFirst({
    where: { id, deletedAt: null },
    select: { id: true },
  });

  if (!existing) throw new NotFoundError("product not found");
};

const assertProductNameUnique = async (tx, { id, name }) => {
  if (name === undefined) return;

  const nameConflict = await tx.product.findFirst({
    where: {
      name,
      deletedAt: null,
      NOT: { id },
    },
    select: { id: true },
  });

  if (nameConflict) throw new ConflictError("product with same name already exists");
};

const buildProductUpdateData = ({
  name,
  description,
  price,
  isActive,
  categoryId,
}) => ({
  ...(name === undefined ? {} : { name }),
  ...(description === undefined ? {} : { description: description ?? null }),
  ...(price === undefined ? {} : { price: Number.parseFloat(price) }),
  ...(isActive === undefined ? {} : { isActive: !!isActive }),
  ...(categoryId === undefined ? {} : { categoryId }),
});

const updateProductImages = async (tx, { id, productImage }) => {
  if (!Array.isArray(productImage) || productImage.length === 0) return;

  // Replace all images for this product (primary will be the first provided URL)
  await tx.productImage.deleteMany({ where: { productId: id } });

  await tx.productImage.createMany({
    data: productImage.map((url, index) => ({
      url,
      isPrimary: index === 0,
      productId: id,
    })),
  });
};

const updateInventoryAndStockMovement = async (tx, {
  id,
  quantity,
  lowStockAlert,
}) => {
  const hasQuantity = quantity !== undefined;
  const hasLowAlert = lowStockAlert !== undefined;
  if (!hasQuantity && !hasLowAlert) return;

  const inventory = await tx.inventory.findUnique({
    where: { productId: id },
  });

  if (!inventory) return;

  if (hasQuantity) {
    const newQty = Number(quantity);
    const delta = newQty - inventory.quantity;

    await tx.inventory.update({
      where: { productId: id },
      data: {
        quantity: newQty,
        ...(hasLowAlert ? { lowStockAlert: Number(lowStockAlert) } : {}),
      },
    });

    if (delta !== 0) {
      await tx.stockMovement.create({
        data: {
          inventoryId: inventory.id,
          type: "ADJUSTMENT",
          quantity: delta,
          note: "Product update",
        },
      });
    }

    return;
  }

  // Only lowStockAlert changed
  await tx.inventory.update({
    where: { productId: id },
    data: { lowStockAlert: Number(lowStockAlert) },
  });
};

const updateProduct = async ({
  id,
  name,
  description,
  price,
  isActive,
  categoryId,
  productImage,
  quantity,
  lowStockAlert,
}) => {
  if (!id) throw new BadRequestError("product id is required");
  if (Number.isNaN(id)) throw new BadRequestError("invalid product id");

  return prisma.$transaction(async (tx) => {
    await ensureProductExists(tx, id);
    await assertProductNameUnique(tx, { id, name });
    if (categoryId !== undefined) {
      await ensureCategoryCanBeAssignedToProduct(tx, categoryId);
    }

    await tx.product.update({
      where: { id },
      data: buildProductUpdateData({
        name,
        description,
        price,
        isActive,
        categoryId,
      }),
    });

    await updateProductImages(tx, { id, productImage });
    await updateInventoryAndStockMovement(tx, { id, quantity, lowStockAlert });

    return tx.product.findUnique({
      where: { id },
      include: {
        images: {
          where: { isPrimary: true },
          take: 1,
          select: { url: true },
        },
        category: { select: { id: true, name: true } },
        inventory: true,
      },
    });
  });
};
const deleteProduct = async ({ id }) => {
  if (!id) throw new BadRequestError("product id is required");
  if (Number.isNaN(id)) throw new BadRequestError("invalid product id");

  await prisma.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        inventory: {
          select: {
            id: true,
            quantity: true,
          },
        },
      },
    });

    if (!product) throw new NotFoundError("product not found");

    if (product.inventory && product.inventory.quantity > 0) {
      await tx.stockMovement.create({
        data: {
          inventoryId: product.inventory.id,
          type: "ADJUSTMENT",
          quantity: -product.inventory.quantity,
          note: "Product deleted",
        },
      });

      await tx.inventory.update({
        where: { productId: id },
        data: { quantity: 0 },
      });
    }

    await tx.product.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
      },
    });
  });
};

module.exports = {
  findAll,
  findById,
  create,
  updateProduct,
  deleteProduct,
};
