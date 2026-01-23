const express = require('express');
const config = require('./config');
const app = express();
const port = config.port;

app.get('/', (req, res) => {
    res.json({message: 'Hello World!'});
})

app.use((req, res) => {
  res.status(404).json({ error: true, message: `Route not found ${req.url}` });
});

app.use((error, req, res, next) => {
  console.error(`Error found in the application: ${error.message}`);
  console.error(`Error stack: ${error.stack}`);
  res.status(500).json({ error: true, message: "Oops! something went wrong" });
});

app.listen(port, (error) => {
    if(error) {
        console.error('❌ Error starting the server: ', error);
    } else {
        console.log(`Server is up and running on port ${port} 🚀`)
    }
})