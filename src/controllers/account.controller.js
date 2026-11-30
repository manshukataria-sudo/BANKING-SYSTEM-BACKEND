const accountModel = require("../models/account.model");

const createAccountController = async function (req, res) {
  // AS USER WAS ATTACHED WITH REQ OBJECT
  const user = req.user;

  const account = await accountModel.create({
    user: user._id,
  });

  res.status(201).json({
    account,
  });
};

// Get all user's accounts
async function getUserAccountsController(req, res) {
  const accounts = await accountModel.find({ user: req.user._id });

  res.status(200).json({
    accounts,
  });
}

// Get account balance controller
async function getAccountBalanceController(req, res) {
  //--- DYNAMIC ACCOUNT FETCHED FROM REQ.PARAM  ----

  const { accountId } = req.params;

  // CHECK IF ACCOUNT BELONGS TO USER, WHO IS REQUESTING FOR BALANCE
  const account = await accountModel.findOne({
    _id: accountId,
    user: req.user._id,
  });

  if (!account) {
    return res.status(404).json({
      message: "Account not found",
    });
  }

  // IF CHECKS PASSED, FETCH THE BALANCE USING THE MODEL METHOD "GET BALANCE"
  const balance = await account.getAccountBalance();

  return res.status(200).json({
    account: account._id,
    balance,
    message: "Balance fetched successfully",
  });
}
module.exports = {
  createAccountController,
  getUserAccountsController,
  getAccountBalanceController,
};
