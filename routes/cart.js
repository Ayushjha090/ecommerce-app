const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart');
const { validator, authenticate } = require('../middleware');
const { addItemSchema, updateItemSchema, cartItemParamSchema } = require('../validators/cart');

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', validator({ body: addItemSchema }), cartController.addItem);
router.put('/items/:itemId', validator({ params: cartItemParamSchema, body: updateItemSchema }), cartController.updateItem);
router.delete('/items/:itemId', validator({ params: cartItemParamSchema }), cartController.removeItem);
router.delete('/', cartController.clearCart);

module.exports = router;
