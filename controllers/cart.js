const cartService = require("../services/cart");
const { HTTP_STATUS } = require("../utils/constants");

const getCart = async (req, res, next) => {
  try {
    const {id: userId} = req.user;
    const cart = await cartService.getCart(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "cart fetched successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

const addItem = async (req, res, next) => {
  try {
    const {id: userId} = req.user;
    const {productId, quantity} = req.body;
    const cart = await cartService.addItem(userId, {productId, quantity});
    
    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "item added successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const {id: userId} = req.user;
    const {itemId} = req.params;
    const {quantity} = req.body;
    const cart = await cartService.updateItem(userId, parseInt(itemId), {quantity});

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "item updated successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

const removeItem = async (req, res, next) => {
  try {
    const {id: userId} = req.user;
    const {itemId} = req.params;
    const cart = await cartService.removeItem(userId, parseInt(itemId));
    
    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "item removed successfully",
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await cartService.clearCart(req.user.id);
    
    return res.status(HTTP_STATUS.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart
};
