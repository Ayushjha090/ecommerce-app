const { usersService } = require("../services");

const signupCustomer = async (req, res, next) => {
  try {
    const user = await usersService.signupCustomer(req.body);

    return res.status(201).json({
      error: false,
      message: "customer account created successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const createAdmin = async (req, res, next) => {
  try {
    const user = await usersService.createAdmin(req.body);

    return res.status(201).json({
      error: false,
      message: "admin account created successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const loginResult = await usersService.login({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });

    return res.status(200).json({
      error: false,
      message: "login successful",
      data: loginResult,
    });
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await usersService.me(req.user);
    return res.status(200).json({
      error: false,
      message: "user profile fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  signupCustomer,
  createAdmin,
  login,
  me,
};
