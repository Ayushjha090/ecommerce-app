const express = require("express");

const { adminsController } = require("../controllers");
const { authenticate, authorizeRoles, validator } = require("../middleware");
const { loginSchema, signupSchema } = require("../validators/users");

const router = express.Router();

const adminAuthenticate = [
  authenticate,
  authorizeRoles("ADMIN", "SUPER_ADMIN"),
];

router.post(
  "/register",
  adminAuthenticate,
  validator({ body: signupSchema }),
  adminsController.createAdmin,
);
router.post("/login", validator({ body: loginSchema }), adminsController.login);
router.get("/me", adminAuthenticate, adminsController.me);
router.post("/logout", adminAuthenticate, adminsController.logout);

module.exports = router;
