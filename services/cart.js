const prisma = require("./prisma");
const {
  BadRequestError,
  NotFoundError,
} = require("../utils/errors");

const getCart = async (userId) => {
  if (!userId) {
    throw new BadRequestError("user id is required");
  }

  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: { product: true }
        }
      }
    });
  }

  let subTotal = 0;
  const formattedItems = cart.items.map(item => {
    const itemTotal = item.quantity * Number(item.product.price);
    subTotal += itemTotal;
    return {
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      price: Number(item.product.price),
      quantity: item.quantity,
      itemTotal
    };
  });

  return {
    id: cart.id,
    userId: cart.userId,
    items: formattedItems,
    summary: {
      totalItems: cart.items.length,
      subTotal,
      grandTotal: subTotal 
    }
  };
};

const addItem = async (userId, { productId, quantity }) => {
  if (!userId) throw new BadRequestError("user id is required");

  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }

  const product = await prisma.product.findUnique({
    where: { id: productId, deletedAt: null, isActive: true },
    include: { inventory: true }
  });

  if (!product) {
    throw new NotFoundError("Product not found or unavailable");
  }

  if (product.inventory && quantity > product.inventory.quantity) {
    throw new BadRequestError(`Only ${product.inventory.quantity} items available`);
  }

  const existingItem = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId: productId }
  });

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    if (product.inventory && newQuantity > product.inventory.quantity) {
       throw new BadRequestError(`Only ${product.inventory.quantity} items available total`);
    }
    
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQuantity }
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: productId,
        quantity: quantity
      }
    });
  }

  return getCart(userId);
};

const updateItem = async (userId, itemId, { quantity }) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new NotFoundError("Cart not found");

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { product: { include: { inventory: true } } }
  });

  if (!item) throw new NotFoundError("Cart item not found");

  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    if (item.product.inventory && quantity > item.product.inventory.quantity) {
      throw new BadRequestError(`Only ${item.product.inventory.quantity} items available`);
    }
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity }
    });
  }

  return getCart(userId);
};

const removeItem = async (userId, itemId) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new NotFoundError("Cart not found");

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id }
  });

  if (!item) throw new NotFoundError("Cart item not found");

  await prisma.cartItem.delete({ where: { id: itemId } });

  return getCart(userId);
};

const clearCart = async (userId) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return { message: "Cart is already empty" };

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  return { message: "Cart cleared successfully" };
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart
};
