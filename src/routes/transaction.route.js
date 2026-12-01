const express = require("express");
const {
  authMiddleware,
  authSystemUserMiddleware,
} = require("../middleware/auth.middleware");
const {
  createTransaction,
  createInitialFundTransaction,
} = require("../controllers/transaction.controller");
const router = express.Router();


/**
 * - POST /api/transaction
 * - Create a new transactions
 */
router.post("/", authMiddleware, createTransaction);

/**
 * - POST /api/transaction/system/initial-funds
 * Create initial funds transaction from the system
 * */
router.post(
  "/system/initial-funds/",
  authSystemUserMiddleware,
  createInitialFundTransaction,
);
module.exports = router;
