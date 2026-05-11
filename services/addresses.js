const prisma = require("./prisma");
const { BadRequestError, NotFoundError } = require("../utils/errors");
const {
  assertPositiveInteger,
  assertNonEmptyString,
  assertBoolean,
  assertObject,
  assertNonEmptyObject,
} = require("../utils/helper");

const MAX_ADDRESSES = 10;

const removeUndefinedFields = (data) => {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );
};

const validateAddressFields = (data, { requireAll = false } = {}) => {
  const requiredStringFields = [
    "fullName",
    "phone",
    "line1",
    "city",
    "state",
    "pincode",
  ];

  requiredStringFields.forEach((fieldName) => {
    if (requireAll || data[fieldName] !== undefined) {
      assertNonEmptyString(data[fieldName], fieldName);
    }
  });

  if (data.line2 !== undefined && data.line2 !== null) {
    if (typeof data.line2 !== "string") {
      assertNonEmptyString(data.line2, "line2");
    }
  }

  if (data.country !== undefined) {
    assertNonEmptyString(data.country, "country");
  }

  if (data.isDefault !== undefined) {
    assertBoolean(data.isDefault, "isDefault");
  }
};

const getUserAddresses = async (userId) => {
  assertPositiveInteger(userId, "userId");

  return prisma.address.findMany({
    where: { userId, deletedAt: null },
    orderBy: { isDefault: "desc" },
  });
};

const getAddressById = async (userId, id) => {
  assertPositiveInteger(userId, "userId");
  assertPositiveInteger(id, "id");

  const address = await prisma.address.findFirst({
    where: { id, userId, deletedAt: null },
  });
  if (!address) throw new NotFoundError("address not found");
  return address;
};

const createAddress = async (userId, data) => {
  assertPositiveInteger(userId, "userId");
  assertObject(data, "request body");

  validateAddressFields(data, { requireAll: true });

  return prisma.$transaction(async (tx) => {
    const addressCount = await tx.address.count({
      where: { userId, deletedAt: null },
    });

    if (addressCount >= MAX_ADDRESSES) {
      throw new BadRequestError(
        `Maximum of ${MAX_ADDRESSES} addresses allowed per user`,
      );
    }

    const isDefault = addressCount === 0 ? true : Boolean(data.isDefault);

    if (isDefault) {
      await tx.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        ...removeUndefinedFields(data),
        country: data.country ?? "India",
        isDefault,
        userId,
      },
    });
  });
};

const updateAddress = async (userId, id, data) => {
  assertPositiveInteger(userId, "userId");
  assertPositiveInteger(id, "id");
  assertNonEmptyObject(data, "request body");

  validateAddressFields(data);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.address.findFirst({
      where: { id, userId, deletedAt: null },
    });
    if (!existing) throw new NotFoundError("address not found");

    const addressData = removeUndefinedFields(data);

    if (addressData.isDefault === false && existing.isDefault) {
      const otherAddressCount = await tx.address.count({
        where: { userId, deletedAt: null, id: { not: id } },
      });

      if (otherAddressCount === 0) {
        delete addressData.isDefault;
      }
    }

    if (addressData.isDefault) {
      await tx.address.updateMany({
        where: { userId, id: { not: id } },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id },
      data: addressData,
    });
  });
};

const deleteAddress = async (userId, id) => {
  assertPositiveInteger(userId, "userId");
  assertPositiveInteger(id, "id");

  await prisma.$transaction(async (tx) => {
    const existing = await tx.address.findFirst({
      where: { id, userId, deletedAt: null },
    });
    if (!existing) throw new NotFoundError("address not found");

    await tx.address.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    if (existing.isDefault) {
      const nextAddress = await tx.address.findFirst({
        where: { userId, deletedAt: null },
        orderBy: { createdAt: "desc" },
      });
      if (nextAddress) {
        await tx.address.update({
          where: { id: nextAddress.id },
          data: { isDefault: true },
        });
      }
    }
  });

  return getUserAddresses(userId);
};

module.exports = {
  getUserAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
};
