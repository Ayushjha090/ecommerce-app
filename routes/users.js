const express = require("express");

const { usersController } = require("../controllers");
const { userAuthenticate, authenticate, authorizeRoles, validator } = require("../middleware");
const { loginSchema, signupSchema } = require("../validators/users");

const router = express.Router();

router.post("/signup", validator({ body: signupSchema }), usersController.signupCustomer);
router.post("/login", validator({ body: loginSchema }), usersController.login);
router.post(
  "/admins",
  authenticate,
  authorizeRoles("ADMIN", "SUPER_ADMIN"),
  validator({ body: signupSchema }),
  usersController.createAdmin,
);
router.get("/me", userAuthenticate, usersController.me)

module.exports = router;
