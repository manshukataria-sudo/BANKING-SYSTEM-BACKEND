const mongooose = require("mongoose");

function connectToDB() {
  mongooose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("MongoDB connected successfully");
    })
    .catch((err) => {
      console.log("Error while connecting to DB");
      process.exit(1);
    });
}


module.exports = connectToDB