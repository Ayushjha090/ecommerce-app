const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// Config
const config = require("./config");

// Middlewares
const {notFound, errorHandler, requestLogger} = require('./middleware')

// Routes
const { categoriesRoute, productsRoute, usersRoute, adminsRoute, cartRoute, addressesRoute, ordersRoute } = require("./routes");

const app = express();
app.use(express.json());
app.use(cors({
  origin: config.allowedOrigins,
  methods: config.allowedMethods,
  allowedHeaders: config.allowedHeaders,
  allowedCredentials: config.allowedCredentials,
  allowedMaxAge: config.allowedMaxAge
}));
app.use(helmet());
app.use(requestLogger);

app.get('/', (req, res) => {
    res.json({message: 'Hello World!'});
})

app.use("/categories", categoriesRoute);
app.use("/products", productsRoute);
app.use("/admins", adminsRoute);
app.use("/users", usersRoute);
app.use("/cart", cartRoute);
app.use("/addresses", addressesRoute);
app.use("/orders", ordersRoute);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
