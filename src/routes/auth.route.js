const express = require("express");
const router = express.Router();
const {
  userRegisterController,
  userLoginController,
  userLogoutController,
} = require("../controllers/auth.controller");

/* POST /api/auth/register */
router.post("/register", userRegisterController);

/* POST /api/auth/login */
router.post("/login", userLoginController);

/**
 * POST /api/auth/logout
 * User logout controller
 */
router.post("/logout", userLogoutController);


module.exports = router;