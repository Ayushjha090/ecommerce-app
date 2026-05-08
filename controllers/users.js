const jwt = require("jsonwebtoken");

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

const login = async (req, res, next) => {
  try {
    const loginResult = await usersService.login({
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
    const user = await usersService.me(req.user);
    return res.status(200).json({
      error: false,
      message: "profile fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

const logout = async (req, res, next) => {
  try {
    const tokenString = req.headers.authorization?.split(" ")[1];
    const decodedToken = jwt.decode(tokenString);

    if (decodedToken && decodedToken.jti) {
      await usersService.logout(decodedToken.jti);
    }

    return res.status(200).json({
      error: false,
      message: "logout successful",
    });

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
