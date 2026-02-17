const mysql = require('mysql2');

const config = require('./index');
const logger = require('../services/logger');

const dbHost = config.dbHost;
const dbPort = config.dbPort;
const dbUser = config.dbUser;
const dbPassword = config.dbPassword;
const dbName = config.dbName;

const connection = mysql.createConnection({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
    ssl: config.nodeEnv === "development" ? false : true,
})

connection.on('connect', () => {
    logger.info("Successfully connected to the databse");
})

connection.on('error', (error) => {
    logger.error("Error connecting database", error)
})

module.exports = connection;