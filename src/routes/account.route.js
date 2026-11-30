const express = require("express");
const { authMiddleware } = require("../middleware/auth.middleware");
const {
  createAccountController,
  getUserAccountsController,
  getAccountBalanceController,
} = require("../controllers/account.controller");
const router = express.Router();

/**
 * - POST /api/accounts/
 * - Create a new account
 * - Protected Route
 */
router.post("/", authMiddleware, createAccountController);

/**
 * GET  /api/accounts/
 * Get all accounts of logged-in user
 * Protected Route
 */

router.get("/", authMiddleware, getUserAccountsController);

/**
 * GET /api/accounts/balance/:accountId
 */
router.get("/balance/:accountId", authMiddleware, getAccountBalanceController);
module.exports = router;
