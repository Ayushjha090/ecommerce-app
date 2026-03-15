const express = require('express');
const router = express.Router();

const { validator } = require("../middleware");
const {categoriesController} = require('../controllers');
const {
  createCategorySchema,
  categoryParamSchema,
} = require("../validators/categories");

router.get('/', categoriesController.getAllCategories);
router.get(
  "/:id",
  validator({ params: categoryParamSchema }),
  categoriesController.getCategoryDetails,
);
router.post(
  "/",
  validator({ body: createCategorySchema }),
  categoriesController.createCategory,
);
router.put(
  "/:id",
  validator({ params: categoryParamSchema, body: createCategorySchema }),
  categoriesController.updateCategory,
);
router.delete(
  "/:id",
  validator({ params: categoryParamSchema }),
  categoriesController.deleteCategory,
);

module.exports = router;