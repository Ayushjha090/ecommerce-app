const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// Config
const config = require('./config');
const db = require("./config/db");

// Middlewares
const {notFound, errorHandler, requestLogger} = require('./middleware')

const app = express();
const port = config.port;
db.connect();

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

app.get('/', (req, res) => {
    res.json({message: 'Hello World!'});
})

app.use(notFound);
app.use(errorHandler);

app.listen(port, (error) => {
    if(error) {
        console.error('❌ Error starting the server: ', error);
    } else {
        console.log(`Server is up and running on port ${port} 🚀`)
    }
})