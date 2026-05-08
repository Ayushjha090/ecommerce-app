const { categoriesService } = require("../services");
const { HTTP_STATUS } = require("../utils/constants");

const getAllCategories = async (req, res, next) => {
  try {
    const categories = await categoriesService.findAll();

    return res
      .status(HTTP_STATUS.OK)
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
    const category = await categoriesService.findById(id);

    return res.status(HTTP_STATUS.OK).json({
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

    return res.status(HTTP_STATUS.CREATED).json({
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
    const updatedCategory = await categoriesService.update({
      id,
      name,
      parentId,
    });

    return res.status(HTTP_STATUS.OK).json({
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
    await categoriesService.deleteCategory({ id });

    return res.status(HTTP_STATUS.NO_CONTENT).send();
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
