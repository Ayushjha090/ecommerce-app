const prisma = require('./prisma');

const fetchAllCategories = async () => {
    try {
        const categories = await prisma.category.findMany();

        return categories;
    } catch (error) {
        throw error;
    }
}

module.exports = {
    fetchAllCategories
}