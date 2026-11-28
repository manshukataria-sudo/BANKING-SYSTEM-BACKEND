const express = require("express");
const authRouter = require("./routes/auth.route");
const cookieParser = require("cookie-parser");
const app = express();

app.use(express.json());
app.use(cookieParser());


// AUTH ROUTE
app.use("/api/auth", authRouter);

module.exports = app;
