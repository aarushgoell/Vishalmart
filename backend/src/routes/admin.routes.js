const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const { allowRoles } = require("../middlewares/role.middleware");
const {
  createUserByAdminController,
  adminDashboardController,
  listUsersController,
  userDetailsController,
  listStoresForAdminController,
} = require("../controllers/admin.controller");
const { createStoreController } = require("../controllers/store.controller");

const router = express.Router();

router.post(
  "/create-user",
  authMiddleware,
  allowRoles("ADMIN"),
  createUserByAdminController
);

router.post(
  "/create-store",
  authMiddleware,
  allowRoles("ADMIN"),
  createStoreController
);

router.get(
  "/dashboard",
  authMiddleware,
  allowRoles("ADMIN"),
  adminDashboardController
);

router.get(
  "/users",
  authMiddleware,
  allowRoles("ADMIN"),
  listUsersController
);

router.get(
  "/users/:id",
  authMiddleware,
  allowRoles("ADMIN"),
  userDetailsController
);

router.get(
  "/stores",
  authMiddleware,
  allowRoles("ADMIN"),
  listStoresForAdminController
);

module.exports = router;
