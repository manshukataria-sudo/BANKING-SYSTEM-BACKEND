const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blackList.model");

async function authMiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  // IF TOKEN IN MISSING
  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, token is missing",
    });
  }

  // CHECK IF TOKEN IS BLACKLISTED
  const isBlacklisted = await tokenBlacklistModel.findOne({ token: token });

  if (isBlacklisted) {
    return res.status(401).json({
      message: "Unauthorized access, token is blacklisted.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ATTACH THE USER FOR NEXT CONTROLLERS
    const user = await userModel.findById(decoded.userId);

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Unauthorized access, token in Invalid",
    });
  }
}

// SYSTEM MIDDLEWARE,
async function authSystemUserMiddleware(req, res, next) {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access. Token is missing.",
    });
  }

  // CHECK IF TOKEN IS BLACKLISTED
  const isBlacklisted = await tokenBlacklistModel.findOne({ token: token });

  if (isBlacklisted) {
    return res.status(401).json({
      message: "Unauthorized access, token is blacklisted.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel
      .findById(decoded.userId)
      .select("+system_user");

    if (!user.system_user) {
      return res.status(403).json({
        messagae: "Forbidden access! Not a system user",
      });
    }

    // IF ALL THE CHECKS ARE PASSED, ATTACH TO REQ OBJECT
    req.user = user;

    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Unauthorized access! token is invalid",
    });
  }
}
module.exports = { authMiddleware, authSystemUserMiddleware };
