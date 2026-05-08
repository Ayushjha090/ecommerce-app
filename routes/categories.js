const express = require('express');
const router = express.Router();

const { authenticate, authorizeRoles, validator } = require("../middleware");
const {categoriesController} = require('../controllers');
const {
  createCategorySchema,
  categoryParamSchema,
} = require("../validators/categories");

const adminOnly = [authenticate, authorizeRoles("ADMIN", "SUPER_ADMIN")];

router.get('/', categoriesController.getAllCategories);
router.get(
  "/:id",
  validator({ params: categoryParamSchema }),
  categoriesController.getCategoryDetails,
);
router.post(
  "/",
  adminOnly,
  validator({ body: createCategorySchema }),
  categoriesController.createCategory,
);
router.put(
  "/:id",
  adminOnly,
  validator({ params: categoryParamSchema, body: createCategorySchema }),
  categoriesController.updateCategory,
);
router.delete(
  "/:id",
  adminOnly,
  validator({ params: categoryParamSchema }),
  categoriesController.deleteCategory,
);

module.exports = router;
