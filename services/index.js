const prismaService = require('./prisma');
const categoriesService = require('./categories');
const productsService = require("./products");
const usersService = require("./users");

module.exports = {
  prismaService,
  categoriesService,
  productsService,
  usersService,
};
