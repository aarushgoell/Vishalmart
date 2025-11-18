const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const { allowRoles } = require("../middlewares/role.middleware");
const {
  getStoreRatingsController,
  listStoresController,
} = require("../controllers/store.controller");

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  allowRoles("USER", "ADMIN", "STORE_OWNER"),
  listStoresController
);

router.get(
  "/my-ratings",
  authMiddleware,
  allowRoles("STORE_OWNER"),
  getStoreRatingsController
);

module.exports = router;
