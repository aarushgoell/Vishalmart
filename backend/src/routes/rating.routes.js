const express = require("express");
const { createRatingController } = require("../controllers/rating.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { allowRoles } = require("../middlewares/role.middleware");

const router = express.Router();

router.post(
  "/submit",
  authMiddleware,
  allowRoles("USER"),
  createRatingController
);

module.exports = router;
