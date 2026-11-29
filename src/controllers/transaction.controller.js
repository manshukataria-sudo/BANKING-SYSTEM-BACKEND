const transactionModel = require("../models/transaction.model");
const accountModel = require("../models/account.model");
const ledgerModel = require("../models/ledger.model");
const mongoose = require("mongoose");

async function createTransaction(req, res) {
  const { fromAccount, toAccount, amount, idempotency } = req.body;
  /**
   * 1. Validate User's request
   */
  // IF ANY OF THE FIELD IS MISSING RETURN ERROR
  if (!fromAccount || !toAccount || !amount || !idempotency) {
    return res.status(400).json({
      message: "From account, To account, amount and idempotency are required",
    });
  }

  // CHECK IF FROM_ACCOUNT and TO_ACCOUNT EXISTS
  const fromUserAccount = await accountModel.findOne({ _id: fromAccount });
  const toUserAccount = await accountModel.findOne({ _id: toAccount });

  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({
      message: "Either From account or To account is INVALID",
    });
  }

  /**
   * 2. Validate Idempotency key
   */

  //  CHECKS IF THERE EXISTS ANY TRANSACTION WITH PROVIDED IDEMPOTENCY KEY
  const isTransactionAlreadyExists = await transactionModel.findOne({
    idempotencyKey: idempotency,
  });

  if (isTransactionAlreadyExists) {
    if (isTransactionAlreadyExists.status === "COMPLETED") {
      return res.status(200).json({
        message: "Transaction already completed",
        transaction: isTransactionAlreadyExists,
      });
    }

    if (isTransactionAlreadyExists.status === "PENDING") {
      return res.status(200).json({
        message: "Transaction is still processing",
      });
    }

    if (isTransactionAlreadyExists.status === "FAILED") {
      return res.status(500).json({
        message: "Transaction failed! Please retry",
      });
    }

    if (isTransactionAlreadyExists.status === "REVERSED") {
      return res.status(500).json({
        message: "Transaction was reversed. Please retry",
      });
    }
  }

  /**
   * 3. Check account status
   */

  if (
    fromUserAccount.status !== "ACTIVE" ||
    toUserAccount.status !== "ACTIVE"
  ) {
    return res.status(400).json({
      message: "Both fromAccount and toAccount must be ACTIVE",
    });
  }

  /**
   * 4. Derive Sender's balance from ledger
   */

  const balance = await fromUserAccount.getAccountBalance();

  if (balance < amount) {
    return res.status(400).json({
      message: `Insufficient Balance. Current Balance : ${balance}. Requested amount : ${amount}`,
    });
  }

  /**
   * 5. Create Transaction (PENDING)
   */

  /*
   * To follow the ACID properties, MONGO_DB provides the session functionality
   * In it we start the transaction.
   * If any of the step fails in transaction, all previous completed steps should rollback in transaction.
   * It he lps to maintain the data integrity and consistency in DB
   */

  const session = await mongoose.startSession();
  session.startTransaction();

  const transaction = await transactionModel.creat(
    {
      fromAccount,
      toAccount,
      amount,
      idempotency,
      status: "PENDING",
    },
    { session },
  );

  const debitLedgerEntry = await ledgerModel.create(
    {
      fromAccount,
      amount,
      transaction: transaction._id,
      type: "DEBIT",
    },
    { session },
  );

  const creditLedgerEntry = await ledgerModel.create(
    {
      toAccount,
      amount,
      transaction: transaction._id,
      type: "CREDIT",
    },
    { session },
  );

  transaction.status = "COMPLETED";
  transaction.save({ session });

  await session.commitTransaction();
  session.endSession();

  /**
   * 10. Send email notification
   * */
}

module.exports = {
  createTransaction,
};
