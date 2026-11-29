const express = require("express");
const { authMiddleware } = require("../middleware/auth.middleware");
const { createTransaction } = require("../controllers/transaction.controller");
const router = express.Router();

/**
 * - POST /api/transactions
 * - Create a new transactions
 */

router.post("/", authMiddleware, createTransaction);


module.exports = router;
