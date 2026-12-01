const userModel = require("../models/user.model");
const tokenBlacklistModel = require("../models/blackList.model");
const jwt = require("jsonwebtoken");
const { sendRegistrationEmail } = require("../services/mail.service");

/**
 * - User register controller
 * - POST /api/auth/register
 */
async function userRegisterController(req, res) {
  const { email, password, name } = req.body;

  const ifExists = await userModel.findOne({ email: email });

  if (ifExists) {
    return res.status(422).json({
      status: "failed",
      message: "User already exists with email",
    });
  }

  const user = await userModel.create({
    email,
    password,
    name,
  });

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });

  res.cookie("token", token);

  // RESOURCE CREATED
  res.status(201).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    token,
  });

  // SENDING EMAIL AFTER REGISTRATION
  await sendRegistrationEmail(user.email, user.name);
}

/**
 * - User login controller
 * - POST /api/auth/login
 */
async function userLoginController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({
      message: "Email or password is INVALID",
    });
  }

  const isValidPassword = await user.comparePassword(password);

  if (!isValidPassword) {
    return res.status(401).json({
      message: "Email or password is INVALID",
    });
  }

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });

  res.cookie("token", token);

  res.status(200).json({
    user: {
      userId: user._id,
      name: user.name,
      email: user.email,
    },
    message: "User logged in successfully",
    token,
  });
}

/**
 * POST /api/auth/logout
 * User logout controller
 */
async function userLogoutController(req, res) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(400).json({
      message: "User logged out successfully.",
    });
  }

  // CLEAR THE TOKEN
  res.cookie("token", "");

  // --- BLACKLIST THE TOKEN IF PRESENT
  await tokenBlacklistModel.create({ token: token });

  return res.status(200).json({
    message: "You have logged out successfully",
  });
}

module.exports = {
  userRegisterController,
  userLoginController,
  userLogoutController,
};
