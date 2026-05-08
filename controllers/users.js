const { usersService } = require("../services");
const { HTTP_STATUS } = require("../utils/constants");

const signupCustomer = async (req, res, next) => {
  try {
    const user = await usersService.signupCustomer(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      error: false,
      message: "customer account created successfully",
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

    return res.status(HTTP_STATUS.OK).json({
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
    return res.status(HTTP_STATUS.OK).json({
      error: false,
      message: "profile details fetched successfully",
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
}

const logout = async (req, res, next) => {
  try {
    await usersService.logout(req.session.token);

    return res.status(HTTP_STATUS.NO_CONTENT).send();

  } catch (error) {
    next(error);
  }
}

module.exports = {
  signupCustomer,
  login,
  me,
  logout
};
