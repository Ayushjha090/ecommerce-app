const { productsService } = require("../services");
const { BadRequestError } = require("../utils/errors");

const getAllProducts = async (req, res, next) => {
  try {
    const products = await productsService.findAll();

    return res.status(200).json({
      error: false,
      message: "products fetched successfully",
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

const getProductDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw new BadRequestError("product id is required");
    }
    if (Number.isNaN(id)) {
      throw new BadRequestError("invalid product id");
    }
    const product = await productsService.findById({ id });

    return res.status(200).json({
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

    return res.status(200).json({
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
    if (!id) {
      throw new BadRequestError("product id is required");
    }
    if (Number.isNaN(id)) {
      throw new BadRequestError("invalid product id");
    }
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

    return res.status(200).json({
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
    if (!id) {
      throw new BadRequestError("product id is required");
    }
    if (Number.isNaN(id)) {
      throw new BadRequestError("invalid product id");
    }

    await productsService.deleteProduct({ id });

    return res.status(200).json({
      error: false,
      message: "product deleted successfully",
      data: {},
    });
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
