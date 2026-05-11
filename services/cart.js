const prisma = require("./prisma");
const { BadRequestError, NotFoundError } = require("../utils/errors");
const {
  assertPositiveInteger,
  assertNonNegativeInteger,
  assertObject,
  assertRequired,
} = require("../utils/helper");

const cartInclude = {
  items: {
    include: {
      product: true,
    },
  },
};

const formatCart = (cart) => {
  let subTotal = 0;
  let totalItems = 0;

  const formattedItems = cart.items.map((item) => {
    const isAvailable = item.product.isActive && !item.product.deletedAt;
    const itemTotal = isAvailable
      ? item.quantity * Number(item.product.price)
      : 0;

    subTotal += itemTotal;
    totalItems += item.quantity;

    return {
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      price: Number(item.product.price),
      quantity: item.quantity,
      itemTotal,
      isAvailable,
    };
  });

  return {
    id: cart.id,
    userId: cart.userId,
    items: formattedItems,
    summary: {
      totalItems,
      subTotal,
    },
  };
};

const getCart = async (userId) => {
  assertRequired(userId, "userId");
  assertPositiveInteger(userId, "userId");

  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: cartInclude,
  });

  return formatCart(cart);
};

const addItem = async (userId, data) => {
  assertRequired(userId, "userId");
  assertPositiveInteger(userId, "userId");
  assertObject(data, "request body");

  const { productId, quantity } = data;
  assertRequired(productId, "productId");
  assertRequired(quantity, "quantity");
  assertPositiveInteger(productId, "productId");
  assertPositiveInteger(quantity, "quantity");

  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    const product = await tx.product.findUnique({
      where: { id: productId, deletedAt: null, isActive: true },
      include: { inventory: true },
    });

    if (!product) {
      throw new NotFoundError("product not found or unavailable");
    }

    const existingItem = await tx.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    const newQuantity = (existingItem?.quantity ?? 0) + quantity;
    if (product.inventory && newQuantity > product.inventory.quantity) {
      throw new BadRequestError(
        `Only ${product.inventory.quantity} items available`,
      );
    }

    await tx.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      update: { quantity: newQuantity },
      create: {
        cartId: cart.id,
        productId,
        quantity,
      },
    });

    const updatedCart = await tx.cart.findUnique({
      where: { userId },
      include: cartInclude,
    });

    return formatCart(updatedCart);
  });
};

const updateItem = async (userId, itemId, data) => {
  assertRequired(userId, "userId");
  assertRequired(itemId, "itemId");
  assertPositiveInteger(userId, "userId");
  assertPositiveInteger(itemId, "itemId");
  assertObject(data, "request body");

  const { quantity } = data;
  assertRequired(quantity, "quantity");
  assertNonNegativeInteger(quantity, "quantity");

  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new NotFoundError("cart not found");

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { product: { include: { inventory: true } } },
  });

  if (!item) throw new NotFoundError("cart item not found");

  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    if (item.product.inventory && quantity > item.product.inventory.quantity) {
      throw new BadRequestError(
        `Only ${item.product.inventory.quantity} items available`,
      );
    }
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  return getCart(userId);
};

const removeItem = async (userId, itemId) => {
  assertRequired(userId, "userId");
  assertRequired(itemId, "itemId");
  assertPositiveInteger(userId, "userId");
  assertPositiveInteger(itemId, "itemId");
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new NotFoundError("cart not found");

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });

  if (!item) throw new NotFoundError("cart item not found");

  await prisma.cartItem.delete({ where: { id: itemId } });

  return getCart(userId);
};

const clearCart = async (userId) => {
  assertRequired(userId, "userId");
  assertPositiveInteger(userId, "userId");
  const cart = await prisma.cart.findUnique({ where: { userId } });

  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }

  return getCart(userId);
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
};
