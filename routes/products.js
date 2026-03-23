const express = require('express');
const router = express.Router();

const { validator } = require("../middleware");
const {productsController} = require('../controllers');
const {
  createProductSchema,
  productParamsSchema,
  updateProductSchema,
} = require("../validators/products");

router.get('/', productsController.getAllProducts);
router.get(
  "/:id",
  validator({ params: productParamsSchema }),
  productsController.getProductDetails,
);
router.post(
  "/",
  validator({ body: createProductSchema }),
  productsController.createProduct,
);
router.put(
  "/:id",
  validator({ params: productParamsSchema, body: updateProductSchema }),
  productsController.updateProduct,
);
router.delete(
  "/:id",
  validator({ params: productParamsSchema }),
  productsController.deleteProduct,
);

module.exports = router;