const express = require("express");

const { usersController } = require("../controllers");
const { authenticate, validator } = require("../middleware");
const { loginSchema, signupSchema } = require("../validators/users");

const router = express.Router();

router.post("/signup", validator({ body: signupSchema }), usersController.signupCustomer);
router.post("/login", validator({ body: loginSchema }), usersController.login);
router.get("/me", authenticate, usersController.me);
router.post("/logout", authenticate, usersController.logout);

module.exports = router;
