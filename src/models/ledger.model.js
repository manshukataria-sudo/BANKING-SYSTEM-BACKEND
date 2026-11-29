const mongoose = require("mongoose");
const {
  deleteOne,
  findOneAndUpdate,
  findOneAndDelete,
  updateOne,
  findOneAndReplace,
  updateMany,
} = require("./transaction.model");

const ledgerSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account",
    required: [true, "Ledger entry must be associated to an account"],
    index: true,
    // ONCE ENTRY CREATED, IT SHOULD NOT CHANGE AT ALL
    immutalbe: true,
  },

  amount: {
    type: Number,
    required: [true, "Transaction cannot proceed without an amount"],
    immutalbe: true,
  },

  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "transaction",
    required: [true, "Ledger must be associated to a transaction"],
    immutable: true,
    index: true,
  },

  type: {
    type: String,
    enum: {
      values: ["CREDIT", "DEBIT"],
      message: "Type can be either CREDIT or DEBIT",
    },
    required: [true, "Ledger type is required"],
    immutable: true,
  },
});

// HOOKS ARE USED TO PREVENT THE MODIFICATIONS IN FUTURE
function preventLedgerModification() {
  throw new Error(
    "Ledger entries are immutable and cannot be modified or deleted",
  );
}

ledgerSchema.pre(findOneAndUpdate, preventLedgerModification);
ledgerSchema.pre(findOneAndDelete, preventLedgerModification);
ledgerSchema.pre(updateOne, preventLedgerModification);
ledgerSchema.pre(deleteOne, preventLedgerModification);
ledgerSchema.pre(findOneAndReplace, preventLedgerModification);
ledgerSchema.pre(updateMany, preventLedgerModification);
ledgerSchema.pre(findByIdAndDelete, preventLedgerModification);

const ledgerModel = mongoose.model("ledger", ledgerSchema);
module.exports = ledgerModel;
