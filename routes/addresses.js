const express = require('express');
const router = express.Router();
const addressesController = require('../controllers/addresses');
const { validator, authenticate } = require('../middleware');
const { createAddressSchema, updateAddressSchema, addressParamSchema } = require('../validators/addresses');

router.use(authenticate);

router.get('/', addressesController.getUserAddresses);
router.get('/:id', validator({ params: addressParamSchema }), addressesController.getAddressById);
router.post('/', validator({ body: createAddressSchema }), addressesController.createAddress);
router.put('/:id', validator({ params: addressParamSchema, body: updateAddressSchema }), addressesController.updateAddress);
router.delete('/:id', validator({ params: addressParamSchema }), addressesController.deleteAddress);

module.exports = router;
