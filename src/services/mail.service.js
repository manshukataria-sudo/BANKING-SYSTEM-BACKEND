const nodemailer = require("nodemailer");

/* 
TRANSPORTER INTERACTS WITH SMTP SERVERS (responsible for handling emails)
*/
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// VERIFY THE CONNECTION CONFIGURATION
transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to email server:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

// FUNCTION TO SEND EMAIL
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `Backend Ledger <${process.env.EMAIL_USER}>`, // sender address
      to, // list of reveivers
      subject, // subject line
      text, // plain text body
      html, // html body
    });
    console.log("Message send: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email: ", error);
  }
};

// FUNCTION TO SEND REGISTRATION EMAIL
async function sendRegistrationEmail(userEmail, name) {
  const subject = "Welcome to Backend Ledger!";
  const text = `Hello ${name},\n\nThank you for registering at Backend Ledger.
    We're excited to have you on board!\n\n Best Regards,\nThe Backend Ledger Team`;

  const html = `<p>Hello ${name},</p><p>Thank you for registering at Backend
    Ledger. We're excited to have you on board!</p> <p>Best regards, <br> The Backend
    Ledger Team</p>`;

  await sendEmail(userEmail, subject, text, html);
}

// FUNCTION TO SEND AMOUNT DEBITED NOTIFICATION
async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Successful";
  const text = `Hello ${name},\n\nYour transfer of ${amount} to account ${toAccount} is successful.
    If not done by you call immediately 1800-1234-1234.\n\n Best Regards,\nThe Backend Ledger Team`;

  const html = `<p>Hello ${name},</p><p>Your transfer of ${amount} to account ${toAccount} is successful.</p> 
  <p> If not done by you call immediately 1800-1234-1234.</p> <p>Best regards, <br> The Backend
    Ledger Team</p>`;

  await sendEmail(userEmail, subject, text, html);
}

// FUNCTION TO SEND TRANSACTION FAILURE EMAIL
async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Failed";
  const text = `Hello ${name},\n\n We regret to inform you that your transaction of ${amount} to account ${toAccount}
  has failed.\n We are continuously improving our services.\n\nBest Regards,\n The Backend Ledger Team`;
  const html = `<p> Hello ${name},</p> <p> We regret to inform you that your transaction of ${amount} to account ${toAccount}
  has failed.</p> <p> We are continuously improving our services.</p> <p> Best Regards, <br> The Backend Ledger Team </p>`;

  await sendEmail(userEmail, subject, text, html);
}
module.exports = {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail,
};
