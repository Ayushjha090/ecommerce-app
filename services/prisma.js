const {PrismaMariaDb} = require('@prisma/adapter-mariadb')
const {PrismaClient} = require('@prisma/client');

const config = require('../config');
const logger = require('../services/logger');

const adapter = new PrismaMariaDb({
    host: config.dbHost,
    port: config.dbPort,
    user: config.dbUser,
    password: config.dbPassword,
    database: config.dbName,
    allowPublicKeyRetrieval: true
});

const isDevelopmentMode = config.nodeEnv === "development";

const prisma = new PrismaClient({
    adapter,
    log: isDevelopmentMode ? [{ emit: 'event', level: 'query' }, 'warn', 'error'] : ['warn', 'error'],
    errorFormat: isDevelopmentMode ? 'pretty' : 'minimal',
});

if(isDevelopmentMode) {
    prisma.$on('query', (e) => {
        logger.debug('Prisma Query', {
            query: e.query,
            duration: e.duration
        })
    });
}

process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
});
  
process.on('SIGTERM', async () => {
    await prisma.$disconnect();
    process.exit(0);
});

module.exports = prisma;