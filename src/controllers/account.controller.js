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

module.exports = { createAccountController };
