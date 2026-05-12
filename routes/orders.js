const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders');
const { validator, authenticate } = require('../middleware');
const { createOrderSchema, orderParamSchema, orderQuerySchema } = require('../validators/orders');

router.use(authenticate);

router.post('/', validator({ body: createOrderSchema }), ordersController.createOrder);
router.get('/', validator({ query: orderQuerySchema }), ordersController.getUserOrders);
router.get('/:orderId', validator({ params: orderParamSchema }), ordersController.getUserOrderById);

module.exports = router;
