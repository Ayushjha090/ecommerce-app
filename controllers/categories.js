const { categoriesService } = require("../services");
const { HTTP_STATUS } = require("../utils/constants");

const getAllCategories = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await categoriesService.findAll({ page, limit });

    return res
      .status(HTTP_STATUS.OK)
      .json({
        error: false,
        message: "Categories fetched successfully",
        data: result.data,
        meta: result.meta,
      });
  } catch (error) {
    next(error);
  }
};

const getCategoryStats = async (req, res, next) => {
  try {
    const stats = await categoriesService.getStats();

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "Category stats fetched successfully",
      data: stats,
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

const createCategoryImageUploadUrl = async (req, res, next) => {
  try {
    const { fileName, contentType } = req.body;
    const uploadData = await categoriesService.createImageUploadUrl({
      fileName,
      contentType,
    });

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "Category image upload URL created successfully",
      data: uploadData,
    });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, parentId, description, imageKey } = req.body;
    const newCategory = await categoriesService.create({
      name,
      parentId,
      description,
      imageKey,
    });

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
    const { name, parentId, description, imageKey } = req.body;
    const { id } = req.params;
    const updatedCategory = await categoriesService.update({
      id,
      name,
      parentId,
      description,
      imageKey,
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
  getCategoryStats,
  getCategoryDetails,
  createCategoryImageUploadUrl,
  createCategory,
  updateCategory,
  deleteCategory,
};
