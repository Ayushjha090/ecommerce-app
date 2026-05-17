const ordersService = require("../services/orders");
const { HTTP_STATUS } = require("../utils/constants");
const { assertRequired, assertPositiveInteger } = require("../utils/helper");

const createOrder = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    assertRequired(userId, "userId");
    assertPositiveInteger(userId, "userId");

    const { addressId } = req.body;
    assertRequired(addressId, "addressId");
    assertPositiveInteger(addressId, "addressId");

    const order = await ordersService.createOrder(userId, { addressId });

    return res.status(HTTP_STATUS.CREATED).json({
      error: false,
      message: "order created successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

const getUserOrders = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    assertRequired(userId, "userId");
    assertPositiveInteger(userId, "userId");

    const { page, limit } = req.query;

    const result = await ordersService.getUserOrders(userId, { page, limit });

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "orders fetched successfully",
      data: result.orders,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

const getUserOrderById = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    assertRequired(userId, "userId");
    assertPositiveInteger(userId, "userId");

    const { orderId } = req.params;
    assertRequired(orderId, "orderId");
    assertPositiveInteger(orderId, "orderId");

    const order = await ordersService.getUserOrderById(
      userId,
      parseInt(orderId),
    );

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "order fetched successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    assertRequired(userId, "userId");
    assertPositiveInteger(userId, "userId");

    const { orderId } = req.params;
    assertRequired(orderId, "orderId");
    assertPositiveInteger(orderId, "orderId");

    const order = await ordersService.cancelOrder(userId, parseInt(orderId));

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "order cancelled successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    assertRequired(orderId, "orderId");
    assertPositiveInteger(orderId, "orderId");

    const { status } = req.body;

    const order = await ordersService.updateOrderStatus(parseInt(orderId), status);

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "order status updated successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getUserOrderById,
  cancelOrder,
  updateOrderStatus,
};
