const { usersService } = require("../services");
const { UnauthorizedError } = require("../utils/errors");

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
    const loginResult = await usersService.loginAdmin({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });

    return res.status(200).json({
      error: false,
      message: "session created successfully",
      data: loginResult,
    });
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    if(!req?.user) {
      throw new UnauthorizedError("authentication failed");
    }
    
    return res.status(200).json({
      error: false,
      message: "profile details fetched successfully",
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await usersService.logout(req.session.token);

    return res.status(200).json({
      error: false,
      message: "logout successful",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAdmin,
  login,
  me,
  logout,
};
