const express = require("express");
const cookieParser = require("cookie-parser");
const app = express();

app.use(express.json());
app.use(cookieParser());

/**
 * - Required route
 */
const authRouter = require("./routes/auth.route");
const accountRouter = require("./routes/account.route");
const transactionRouter = require("./routes/transaction.route");

/**
 * - User Routes
 */
app.use("/api/auth", authRouter);
app.use("/api/accounts", accountRouter);
app.use("/api/transaction", transactionRouter);

/**
 * Health Check Api
 */
app.get("/", (req, res) => {
  res.send("Ledger service is up and running");
});
module.exports = app;
