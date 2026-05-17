const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders');
const { validator, authenticate, authorizeRoles } = require('../middleware');
const { createOrderSchema, orderParamSchema, orderQuerySchema, updateOrderStatusSchema } = require('../validators/orders');

router.use(authenticate);

router.post('/', validator({ body: createOrderSchema }), ordersController.createOrder);
router.get('/', validator({ query: orderQuerySchema }), ordersController.getUserOrders);
router.get('/:orderId', validator({ params: orderParamSchema }), ordersController.getUserOrderById);
router.put('/:orderId/cancel', validator({ params: orderParamSchema }), ordersController.cancelOrder);

// Admin route to update order status
router.put('/:orderId/status', authorizeRoles("ADMIN", "SUPER_ADMIN"), validator({ params: orderParamSchema, body: updateOrderStatusSchema }), ordersController.updateOrderStatus);

module.exports = router;
