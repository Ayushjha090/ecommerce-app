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
    // 1 & 2. Fetch address and cart simultaneously
    const [address, cart] = await Promise.all([
      tx.address.findUnique({ where: { id: addressId } }),
      tx.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: { include: { inventory: true } },
            },
          },
        },
      })
    ]);

    if (!address || address.userId !== userId || address.deletedAt) {
      throw new NotFoundError("address not found");
    }

    if (!cart || !cart.items || cart.items.length === 0) {
      throw new BadRequestError("cart is empty");
    }

    // 3. Validation and total calculation in parallel
    const validatedItems = await Promise.all(
      cart.items.map(async (item) => {
        const { product, quantity } = item;

        if (!product.isActive || product.deletedAt) {
          throw new BadRequestError(`product ${product.name} is unavailable`);
        }

        if (!product.inventory || product.inventory.quantity < quantity) {
          throw new BadRequestError(
            `Only ${product.inventory?.quantity || 0} items available for ${product.name}`
          );
        }

        return {
          productId: product.id,
          inventoryId: product.inventory.id,
          quantity,
          productName: product.name,
          unitPrice: Number(product.price),
        };
      })
    );

    const totalAmount = validatedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity, 0
    );

    const orderItemsData = validatedItems.map(({ productId, quantity, productName, unitPrice }) => ({
      productId,
      quantity,
      productName,
      unitPrice,
    }));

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

    // 5. Decrement Inventory and Create Stock Movements in parallel
    await Promise.all(
      validatedItems.map(async (item) => {
        const updatedInventory = await tx.inventory.updateMany({
          where: { 
            productId: item.productId,
            quantity: { gte: item.quantity }
          },
          data: {
            quantity: { decrement: item.quantity }
          }
        });

        if (updatedInventory.count === 0) {
          throw new BadRequestError(`Insufficient stock for ${item.productName}`);
        }
        
        await tx.stockMovement.create({
          data: {
            inventoryId: item.inventoryId,
            type: "SALE",
            quantity: -item.quantity,
            note: `Order #${order.id}`,
          },
        });
      })
    );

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

const cancelOrder = async (userId, orderId) => {
  assertRequired(userId, "userId");
  assertPositiveInteger(userId, "userId");
  assertRequired(orderId, "orderId");
  assertPositiveInteger(orderId, "orderId");

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: orderId, userId, deletedAt: null },
      include: { items: true }
    });

    if (!order) throw new NotFoundError("order not found");

    if (order.status !== "PENDING") {
      throw new BadRequestError("only pending orders can be cancelled");
    }

    // restore stock for each item in parallel
    await Promise.all(
      order.items.map(async (item) => {
        const inventory = await tx.inventory.findUnique({
          where: { productId: item.productId }
        });

        await tx.inventory.update({
          where: { productId: item.productId },
          data: { quantity: { increment: item.quantity } }
        });

        await tx.stockMovement.create({
          data: {
            inventoryId: inventory.id,
            type: "RETURN",
            quantity: item.quantity,
            note: `Order #${orderId} cancelled`,
          }
        });
      })
    );

    const updatedOrder = await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
      include: { items: true }
    });

    return formatOrder(updatedOrder);
  });
};

const updateOrderStatus = async (orderId, status) => {
  assertRequired(orderId, "orderId");
  assertPositiveInteger(orderId, "orderId");
  assertRequired(status, "status");

  const validTransitions = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
  };

  const order = await prisma.order.findFirst({
    where: { id: orderId, deletedAt: null }
  });

  if (!order) throw new NotFoundError("order not found");

  const allowed = validTransitions[order.status];
  if (!allowed.includes(status)) {
    throw new BadRequestError(
      `Cannot transition order from ${order.status} to ${status}`
    );
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { items: true }
  });

  return formatOrder(updatedOrder);
};

module.exports = {
  createOrder,
  getUserOrders,
  getUserOrderById,
  cancelOrder,
  updateOrderStatus,
};
