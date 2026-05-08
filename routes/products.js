const express = require('express');
const router = express.Router();

const { authenticate, authorizeRoles, validator } = require("../middleware");
const {productsController} = require('../controllers');
const {
  createProductSchema,
  productParamsSchema,
  productQuerySchema,
  updateProductSchema,
} = require("../validators/products");

const adminOnly = [authenticate, authorizeRoles("ADMIN", "SUPER_ADMIN")];

router.get('/', validator({ query: productQuerySchema }), productsController.getAllProducts);
router.get(
  "/:id",
  validator({ params: productParamsSchema }),
  productsController.getProductDetails,
);
router.post(
  "/",
  adminOnly,
  validator({ body: createProductSchema }),
  productsController.createProduct,
);
router.patch(
  "/:id",
  adminOnly,
  validator({ params: productParamsSchema, body: updateProductSchema }),
  productsController.updateProduct,
);
router.delete(
  "/:id",
  adminOnly,
  validator({ params: productParamsSchema }),
  productsController.deleteProduct,
);

module.exports = router;
