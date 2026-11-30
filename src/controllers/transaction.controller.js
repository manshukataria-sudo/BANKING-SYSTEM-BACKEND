const transactionModel = require("../models/transaction.model");
const accountModel = require("../models/account.model");
const ledgerModel = require("../models/ledger.model");
const mongoose = require("mongoose");
const { sendTransactionEmail } = require("../services/mail.service");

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
  // PREVENTING PAYMENT TWICE FOR ONE TRANSACTION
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
  if (amount > balance) {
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

  // SAVE THE TRANSACTION IN DB, SO THAT NEW TRANSACTION DON'T START WITH SAME IDEMPOTENCY KEY
  let transaction;
  try {
    transaction = (
      await transactionModel.create(
        [
          {
            fromAccount: fromAccount,
            toAccount,
            amount,
            idempotencyKey: idempotency,
            status: "PENDING",
          },
        ],
        { session },
      )
    )[0];
    const debitLedgerEntry = await ledgerModel.create(
      [
        {
          account: fromAccount,
          amount,
          transaction: transaction._id,
          type: "DEBIT",
        },
      ],
      { session },
    );
    const creditLedgerEntry = await ledgerModel.create(
      [
        {
          account: toAccount,
          amount,
          transaction: transaction._id,
          type: "CREDIT",
        },
      ],
      { session },
    );

    // BEFORE COMMIT THE SESSION UPDATE THE STATUS OF THE TRANSACTION
    await transactionModel.findOneAndUpdate(
      { _id: transaction._id },
      { status: "COMPLETED" },
      { session },
    );

    session.commitTransaction();
    session.endSession();
  } catch (error) {
    res.status(500).json({
      message:
        "Transaction is pending due to some issues. Please try after sometime.",
    });
  }

  /**
   * 10. Send email notification
   * */

  res.status(200).json({
    message: "Transaction completed successfully",
    transaction: transaction,
  });

  await sendTransactionEmail(req.user.email, req.user.name, amount, toAccount);
}

// CONTROLLER FOR INITIAL TRANSACTION, CREATING INITIAL FUNDS
// UNIQUENESS OF IDEMPOTENCY IS CHECKED BY DATABASE BY CONSTRAINT UNIQUE
async function createInitialFundTransaction(req, res) {
  const { toAccount, amount, idempotency } = req.body;

  if (!toAccount || !amount || !idempotency) {
    return res.status(401).json({
      message: "Either toAccount, amount or idempotency is missing",
    });
  }

  const toUserAccount = await accountModel.findOne({ _id: toAccount });

  if (!toUserAccount) {
    return res.status(400).json({
      message: "Invalid toAccount",
    });
  }

  const fromUserAccount = await accountModel.findOne({
    user: req.user._id,
  });

  // STARTING A TRANSACTION SESSION : TO MAINTAIN THE ACID PROPERTIES OF TRANSACTIONS
  const session = await mongoose.startSession();
  session.startTransaction();

  // TRANSACTION IS CREATED ON THE SERVER SIDE, NOT SAVED ON DATABASE
  const transaction = new transactionModel({
    fromAccount: fromUserAccount._id,
    toAccount,
    status: "PENDING",
    amount,
    idempotencyKey: idempotency,
  });

  const debitLedgerEntry = await ledgerModel.create(
    [
      {
        account: fromUserAccount._id,
        type: "DEBIT",
        amount,
        transaction: transaction._id,
      },
    ],
    { session },
  );

  const creditLedgerEntry = await ledgerModel.create(
    [
      {
        account: toAccount,
        type: "CREDIT",
        amount,
        transaction: transaction._id,
      },
    ],
    { session },
  );

  transaction.status = "COMPLETED";
  await transaction.save({ session });

  session.commitTransaction();
  session.endSession();

  return res.status(201).json({
    message: "Initial funds transaction completed successfully",
    transaction,
  });
}

module.exports = {
  createTransaction,
  createInitialFundTransaction,
};
