const express = require('express');
const config = require('./config');
const app = express();
const port = config.port;

app.get('/', (req, res) => {
    res.json({message: 'Hello World!'});
})

app.listen(port, (error) => {
    if(error) {
        console.error('❌ Error starting the server: ', error);
    } else {
        console.log(`Server is up and running on port ${port} 🚀`)
    }
})