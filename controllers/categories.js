const { categoriesService } = require("../services");

const getAllCategories = async (req, res, next) => {
  try {
    const categories = await categoriesService.fetchAllCategories();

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

module.exports = {
  getAllCategories,
};
