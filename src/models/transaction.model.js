const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "account",
      required: [true, "Transaction must be associated to 'from account'"],
      index: true,
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "account",
      required: [true, "Transaction must be associated to 'to account'"],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ["PENDING", "COMPLETED", "REVERSED", "FAILED"],
        message: "Status can be either PENDING, COMPLETED, REVERSED or FAILED",
        required: [true, "Status of transaction is required"],
      },
      default: "PENDING",
    },

    amount: {
      type: Number,
      required: [true, "Amount is required for creating transaction"],
      min: [0, "Transaction with negative amount is not possible"],
    },

    // STOPS USER TO MAKE PAYMENT TWICE FOR ONE TRANSACTION
    idempotencyKey: {
      type: String,
      required: [true, "Idempotency key is required for creating transaction"],
      index: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

const transactionModel = mongoose.model("transaction", transactionSchema);

module.exports = transactionModel;
