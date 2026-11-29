const mongoose = require("mongoose");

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

const accountModel = mongoose.model("account", accountSchema);
module.exports = accountModel;
