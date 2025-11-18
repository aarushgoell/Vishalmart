const {
  createUserByAdmin,
  getDashboardStats,
  getAllUsers,
  getUserDetails,
} = require("../services/admin.service");
const { listStores } = require("../services/store.service");
const { findUserByEmail, hashPassword } = require("../services/auth.service");
const { adminCreateUserSchema } = require("../validations/admin.validation");

async function createUserByAdminController(req, res) {
  try {
    const { name, email, password, address, role } = req.body;

    const inputCheck = adminCreateUserSchema.safeParse(req.body);

    if (!inputCheck.success)
      return res.status(400).json({ message: "Data is not in correct format" });

    const usercheck = await findUserByEmail(email);

    if (usercheck)
      return res.status(409).json({ message: "User already exisits" });

    const hashPass = await hashPassword(password);

    const newUser = await createUserByAdmin(
      name,
      email,
      hashPass,
      address,
      role
    );

    return res.status(201).json({
      message: "User created successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (err) {
    return res.status(401).json({
      message: err.message,
    });
  }
}

async function adminDashboardController(req, res) {
  const stats = await getDashboardStats();
  return res.status(200).json(stats);
}

async function listUsersController(req, res) {
  try {
    const filters = {
      name: req.query.name || undefined,
      email: req.query.email || undefined,
      address: req.query.address || undefined,
      role: req.query.role || undefined,
      sortBy: req.query.sortBy || undefined,
      sortOrder: req.query.sortOrder || undefined,
      page: req.query.page || undefined,
      pageSize: req.query.pageSize || undefined,
    };

    const result = await getAllUsers(filters);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
}

async function userDetailsController(req, res) {
  try {
    const user = await getUserDetails(req.params.id);
    return res.status(200).json(user);
  } catch (err) {
    return res.status(404).json({
      message: err.message,
    });
  }
}

async function listStoresForAdminController(req, res) {
  try {
    const filters = {
      name: req.query.name || undefined,
      email: req.query.email || undefined,
      address: req.query.address || undefined,
      sortBy: req.query.sortBy || undefined,
      sortOrder: req.query.sortOrder || undefined,
    };

    const pagination = {
      page: req.query.page || undefined,
      pageSize: req.query.pageSize || undefined,
    };

    const stores = await listStores(filters, {
      includeOwner: true,
      page: pagination.page,
      pageSize: pagination.pageSize,
    });

    return res.status(200).json(stores);
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
}

module.exports = {
  createUserByAdminController,
  adminDashboardController,
  listUsersController,
  userDetailsController,
  listStoresForAdminController,
};
