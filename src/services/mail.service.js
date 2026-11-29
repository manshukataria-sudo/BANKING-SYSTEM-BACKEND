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

module.exports = {
  sendRegistrationEmail,
};