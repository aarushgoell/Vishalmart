const express = require("express");
const {
  signUpController,
  loginController,
  updatePasswordController,
} = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/signup", signUpController);
router.post("/login", loginController);
router.patch("/password", authMiddleware, updatePasswordController);

module.exports = router;
