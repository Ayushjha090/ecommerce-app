const app = require("./app");
const config = require("./config");

app.listen(config.port, (error) => {
  if (error) {
    console.error("Error starting the server: ", error);
  } else {
    console.log(`Server is up and running on port ${config.port}`);
  }
});
