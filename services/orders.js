const prisma = require("./prisma");
const { BadRequestError, NotFoundError } = require("../utils/errors");
const {
  assertPositiveInteger,
  assertObject,
  assertRequired,
} = require("../utils/helper");

const formatOrder = (order) => {
  return {
    id: order.id,
    userId: order.userId,
    status: order.status,
    totalAmount: Number(order.totalAmount),
    shippingAddress: {
      shippingName: order.shippingName,
      shippingPhone: order.shippingPhone,
      shippingLine1: order.shippingLine1,
      shippingLine2: order.shippingLine2,
      shippingCity: order.shippingCity,
      shippingState: order.shippingState,
      shippingPincode: order.shippingPincode,
      shippingCountry: order.shippingCountry,
    },
    items: order.items ? order.items.map(item => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      productName: item.productName,
      unitPrice: Number(item.unitPrice),
      itemTotal: item.quantity * Number(item.unitPrice),
    })) : [],
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
};

const createOrder = async (userId, data) => {
  assertRequired(userId, "userId");
  assertPositiveInteger(userId, "userId");
  assertObject(data, "request body");

  const { addressId } = data;
  assertRequired(addressId, "addressId");
  assertPositiveInteger(addressId, "addressId");

  return prisma.$transaction(async (tx) => {
    // 1. Fetch address
    const address = await tx.address.findUnique({
      where: { id: addressId },
    });
    if (!address || address.userId !== userId || address.deletedAt) {
      throw new NotFoundError("address not found");
    }

    // 2. Fetch cart with items, products and inventory
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: { inventory: true },
            },
          },
        },
      },
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      throw new BadRequestError("cart is empty");
    }

    // 3. Validation and total calculation
    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of cart.items) {
      const { product, quantity } = item;

      if (!product.isActive || product.deletedAt) {
        throw new BadRequestError(`product ${product.name} is unavailable`);
      }

      if (!product.inventory || product.inventory.quantity < quantity) {
        throw new BadRequestError(`Only ${product.inventory?.quantity || 0} items available for ${product.name}`);
      }

      const unitPrice = Number(product.price);
      totalAmount += unitPrice * quantity;

      orderItemsData.push({
        productId: product.id,
        quantity,
        productName: product.name,
        unitPrice: unitPrice,
      });
    }

    // 4. Create Order and OrderItems
    const order = await tx.order.create({
      data: {
        userId,
        totalAmount,
        status: "PENDING",
        shippingName: address.fullName,
        shippingPhone: address.phone,
        shippingLine1: address.line1,
        shippingLine2: address.line2,
        shippingCity: address.city,
        shippingState: address.state,
        shippingPincode: address.pincode,
        shippingCountry: address.country,
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    // 5. Decrement Inventory and Create Stock Movements
    for (const item of cart.items) {
      const { product, quantity } = item;

      const updatedInventory = await tx.inventory.updateMany({
        where: { 
          productId: product.id,
          quantity: { gte: quantity } // Ensure stock doesn't go below 0
        },
        data: {
          quantity: { decrement: quantity }
        }
      });

      if (updatedInventory.count === 0) {
        throw new BadRequestError(`Insufficient stock for ${product.name} during checkout`);
      }
      
      const inventory = await tx.inventory.findUnique({
        where: { productId: product.id }
      });

      await tx.stockMovement.create({
        data: {
          inventoryId: inventory.id,
          type: "SALE",
          quantity: -quantity, // Negative for stock out
          note: `Order #${order.id}`,
        },
      });
    }

    // 6. Clear Cart
    await tx.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return formatOrder(order);
  });
};

const getUserOrders = async (userId, options = {}) => {
  assertRequired(userId, "userId");
  assertPositiveInteger(userId, "userId");

  const page = parseInt(options.page) || 1;
  const limit = parseInt(options.limit) || 10;
  const skip = (page - 1) * limit;

  const [orders, totalOrders] = await Promise.all([
    prisma.order.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: { items: true },
    }),
    prisma.order.count({
      where: { userId, deletedAt: null },
    }),
  ]);

  return {
    orders: orders.map(formatOrder),
    meta: {
      total: totalOrders,
      page,
      limit,
      totalPages: Math.ceil(totalOrders / limit),
    },
  };
};

const getUserOrderById = async (userId, orderId) => {
  assertRequired(userId, "userId");
  assertPositiveInteger(userId, "userId");
  assertRequired(orderId, "orderId");
  assertPositiveInteger(orderId, "orderId");

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId, deletedAt: null },
    include: { items: true },
  });

  if (!order) {
    throw new NotFoundError("order not found");
  }

  return formatOrder(order);
};

module.exports = {
  createOrder,
  getUserOrders,
  getUserOrderById,
};
