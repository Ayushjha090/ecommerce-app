const prisma = require("./prisma");
const {
  ConflictError,
  BadRequestError,
  NotFoundError,
} = require("../utils/errors");

const findAll = async () => {
  const categories = await prisma.category.findMany({
    where: {
      deletedAt: null,
    },
  });

  return categories;
};

const findById = async (id) => {
  if (!id) {
    throw new BadRequestError("category id is required");
  }
  const category = await prisma.category.findUnique({
    where: {
      id: Number.parseInt(id),
      deletedAt: null,
    },
  });
  if (!category) {
    throw new NotFoundError("category not found");
  }

  return { ...category };
};

const create = async ({ name, parentId }) => {
  if (!name) {
    throw new BadRequestError("category name is required");
  }
  const existingCategory = await prisma.category.findFirst({
    where: {
      name: name,
      deletedAt: null,
    },
  });
  if (existingCategory !== null) {
    throw new ConflictError(`category ${name} already exists`);
  }
  const newCategory = await prisma.category.create({
    data: {
      name: name,
      parentId: parentId ?? null,
    },
  });

  return { ...newCategory };
};

const update = async ({ id, name, parentId }) => {
  if (!id) {
    throw new BadRequestError("category id is required");
  }
  if (!name) {
    throw new BadRequestError("category name is required");
  }
  const category = await prisma.category.findUnique({
    where: {
      id: id,
      deletedAt: null,
    },
  });
  if (!category) {
    throw new NotFoundError("category not found");
  }
  const updatedCategory = await prisma.category.update({
    where: {
      id: id,
    },
    data: {
      name: name,
      parentId: parentId ?? null,
    },
  });

  return { ...updatedCategory };
};

const deleteCategory = async ({ id }) => {
  if (!id) {
    throw new BadRequestError("category id is required");
  }
  const existingCategory = await prisma.category.findUnique({
    where: {
      id: id,
      deletedAt: null,
    },
  });
  if (!existingCategory) {
    throw new NotFoundError("category not found");
  }
  await prisma.category.update({
    where: {
      id: id,
    },
    data: {
      deletedAt: new Date(),
    },
  });
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  deleteCategory,
};
