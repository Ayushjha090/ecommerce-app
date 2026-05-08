const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const passport = require('passport');

// Config
const config = require("./config");
const passportConfig = require('./config/passport')

// Middlewares
const {notFound, errorHandler, requestLogger} = require('./middleware')

// Routes
const { categoriesRoute, productsRoute, usersRoute, adminsRoute } = require("./routes");

const app = express();
const port = config.port;

app.use(express.json());
app.use(cors({
  origin: config.allowedOrigins.split(','),
  methods: config.allowedMethods.split(','),
  allowedHeaders: config.allowedHeaders.split(','),
  allowedCredentials: config.allowedCredentials,
  allowedMaxAge: config.allowedMaxAge
}));
app.use(helmet());
app.use(requestLogger);
app.use(passport.initialize());
passportConfig(passport);

app.get('/', (req, res) => {
    res.json({message: 'Hello World!'});
})

app.use("/categories", categoriesRoute);
app.use("/products", productsRoute);
app.use("/admins", adminsRoute);
app.use("/users", usersRoute);
app.use(notFound);
app.use(errorHandler);

app.listen(port, (error) => {
    if(error) {
        console.error('❌ Error starting the server: ', error);
    } else {
        console.log(`Server is up and running on port ${port} 🚀`)
    }
})
