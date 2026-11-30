const mongoose = require("mongoose");
const ledgerModel = require("../models/ledger.model");

const accountSchema = new mongoose.Schema(
  {
    // CREATED INDEX FOR OPTIMIZATION : SINGLE FIELD INDEX
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: [true, "Account must be associated to user"],
      index: true,
    },

    status: {
      type: String,
      enum: {
        values: ["ACTIVE", "CLOSED", "FROZEN"],
        message: "Status can be either ACTIVE, FROZEN or CLOSED",
      },
      default: "ACTIVE",
    },
    currency: {
      type: String,
      required: [true, "Currency is required for an account"],
      default: "INR",
    },
  },
  {
    timestamps: true,
  },
);

// CREATED COMPOUND INDEX
// HELPS TO FIND ACCOUNT OF PARTICULAR USER WITH PARTICULAR STATUS
// 1 : ASCENDING ORDER
accountSchema.index({ user: 1, status: 1 });

/**
 * DERIVE ACCOUNT'S BALANCE FROM LEDGER
 * Method is attached
 */

accountSchema.methods.getAccountBalance = async function () {
  // USING THE PIPELINE AGGREGATION

  const balanceData = await ledgerModel.aggregate([
    {
      $match: {
        account: this._id,
      },
    },

    {
      $group: {
        _id: null,

        totalDebit: {
          $sum: {
            $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0],
          },
        },

        totalCredit: {
          $sum: {
            $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0],
          },
        },
      },
    },

    {
      $project: {
        _id: 0,
        balance: { $subtract: ["$totalCredit", "$totalDebit"] },
      },
    },
  ]);

  // IT RETURNS AN RESULT ARRAY
  // if account is new and no entry found in ledger
  if (balanceData.length == 0) {
    return 0;
  }

  return balanceData[0].balance;
};

const accountModel = mongoose.model("account", accountSchema);
module.exports = accountModel;
