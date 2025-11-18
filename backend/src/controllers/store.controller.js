const { createStore } = require("../services/admin.service");
const { listStores, getRatingsForOwner } = require("../services/store.service");
const { storeCreateSchema } = require("../validations/store.validation");

async function createStoreController(req, res) {
  try {
    const isValidStore = storeCreateSchema.safeParse(req.body);
    if (!isValidStore.success) {
      return res.status(401).json({
        message: "Invalid store inputs",
      });
    }

    const newStore = await createStore(req.body);
    return res.status(201).json({
      message: "Store created",
      newStore,
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
}

async function getStoreRatingsController(req, res) {
  try {
    const ownerId = req.user.id;
    const stores = await getRatingsForOwner(ownerId);
    res.status(200).json({
      stores,
    });
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
}

async function listStoresController(req, res) {
  try {
    const filters = {
      name: req.query.name || undefined,
      email: req.query.email || undefined,
      address: req.query.address || undefined,
      sortBy: req.query.sortBy || undefined,
      sortOrder: req.query.sortOrder || undefined,
    };

    const pagination = {
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
    };

    const stores = await listStores(filters, {
      includeUserRatingFor: req.user.id,
      page: pagination.page,
      pageSize: pagination.pageSize,
    });

    res.status(200).json(stores);
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
}

module.exports = {
  createStoreController,
  getStoreRatingsController,
  listStoresController,
};
