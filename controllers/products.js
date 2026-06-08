const { productsService } = require("../services");
const { HTTP_STATUS } = require("../utils/constants");
const { toBoolean, toNumber } = require("../utils/helper");

const getAllProducts = async (req, res, next) => {
  try {
    const { categoryId, isActive, minPrice, maxPrice, page, limit } = req.query;

    const result = await productsService.findAll({
      categoryId,
      isActive: toBoolean(isActive),
      minPrice: toNumber(minPrice),
      maxPrice: toNumber(maxPrice),
      page: toNumber(page) === undefined ? 1 : toNumber(page),
      limit: toNumber(limit) === undefined ? 10 : toNumber(limit),
    });

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "products fetched successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

const getProductDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productsService.findById({ id });

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "product fetched successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      isActive,
      categoryId,
      productImage,
      quantity,
      lowStockAlert,
    } = req.body;
    const newProduct = await productsService.create({
      name,
      description,
      price,
      isActive,
      categoryId,
      productImage,
      quantity,
      lowStockAlert,
    });

    return res.status(HTTP_STATUS.CREATED).json({
      error: false,
      message: "product created successfully",
      data: { ...newProduct },
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      isActive,
      categoryId,
      productImage,
      quantity,
      lowStockAlert,
    } = req.body;
    const updatedProduct = await productsService.updateProduct({
      id,
      name,
      description,
      price,
      isActive,
      categoryId,
      productImage,
      quantity,
      lowStockAlert,
    });

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "product updated successfully",
      data: { ...updatedProduct },
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    await productsService.deleteProduct({ id });

    return res.status(HTTP_STATUS.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProductDetails,
  createProduct,
  updateProduct,
  deleteProduct,
};
