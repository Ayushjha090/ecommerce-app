const { categoriesService } = require("../services");
const { BadRequestError } = require("../utils/errors");

const getAllCategories = async (req, res, next) => {
  try {
    const categories = await categoriesService.findAll();

    return res
      .status(200)
      .json({
        error: false,
        message: "Categories fetched successfully",
        data: categories,
      });
  } catch (error) {
    next(error);
  }
};

const getCategoryDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw new BadRequestError("category id is required");
    }
    if (Number.isNaN(id)) {
      throw new BadRequestError("invalid category id");
    }
    const category = await categoriesService.findById(Number.parseInt(id));

    return res.status(200).json({
      error: false,
      message: "Category fetched successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, parentId } = req.body;
    const newCategory = await categoriesService.create({ name, parentId });

    return res.status(200).json({
      error: false,
      message: "Category created successfully",
      data: { ...newCategory },
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, parentId } = req.body;
    const { id } = req.params;
    if (!id) {
      throw new BadRequestError("category id is required");
    }
    if (Number.isNaN(id)) {
      throw new BadRequestError("invalid category id");
    }
    const updatedCategory = await categoriesService.update({
      id: Number.parseInt(id),
      name,
      parentId,
    });

    return res.status(200).json({
      error: false,
      message: "Category updated successfully",
      data: { ...updatedCategory },
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw new BadRequestError("category id is required");
    }
    if (Number.isNaN(id)) {
      throw new BadRequestError("invalid category id");
    }
    await categoriesService.deleteCategory({ id: Number.parseInt(id) });

    return res.status(200).json({
      error: false,
      message: "Category deleted successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCategories,
  getCategoryDetails,
  createCategory,
  updateCategory,
  deleteCategory,
};
