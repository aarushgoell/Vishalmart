const express = require("express");
const app = express();
const dotenv = require("dotenv");
dotenv.config();
const cors = require("cors");
app.use(express.json());
app.use(cors());

const authroute = require("./src/routes/auth.routes");
const adminroute = require("./src/routes/admin.routes");
const ratingroute = require("./src/routes/rating.routes");
const storeRoutes = require("./src/routes/store.routes");

app.use("/auth", authroute);
app.use("/admin", adminroute);
app.use("/rating", ratingroute);
app.use("/store", storeRoutes);

app.get("/", (req, res) => {
  res.send("hi there");
});

app.listen(3000, () => {
  console.log("Server is started");
});
