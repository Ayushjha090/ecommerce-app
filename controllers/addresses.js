const addressService = require("../services/addresses");
const { HTTP_STATUS } = require("../utils/constants");

const getUserAddresses = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const addresses = await addressService.getUserAddresses(userId);

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "addresses fetched successfully",
      data: addresses,
    });
  } catch (error) {
    next(error);
  }
};

const getAddressById = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { id: addressId } = req.params;
    const address = await addressService.getAddressById(userId, addressId);

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "address fetched successfully",
      data: address,
    });
  } catch (error) {
    next(error);
  }
};

const createAddress = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const address = await addressService.createAddress(userId, req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      error: false,
      message: "address added successfully",
      data: address,
    });
  } catch (error) {
    next(error);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { id: addressId } = req.params;
    const address = await addressService.updateAddress(
      userId,
      addressId,
      req.body,
    );

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "address updated successfully",
      data: address,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { id: addressId } = req.params;
    const addresses = await addressService.deleteAddress(userId, addressId);

    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "address deleted successfully",
      data: addresses,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
};
