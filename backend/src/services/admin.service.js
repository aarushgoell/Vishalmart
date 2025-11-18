const prisma = require("../prisma");

const USER_SORTABLE_FIELDS = new Set([
  "name",
  "email",
  "address",
  "role",
  "createdAt",
]);

function normalizeUserSort(sortBy = "name", sortOrder = "asc") {
  const field = USER_SORTABLE_FIELDS.has(sortBy) ? sortBy : "name";
  const order = sortOrder === "desc" ? "desc" : "asc";
  return { field, order };
}

function buildUserWhere(filters = {}) {
  const where = {};
  if (filters.name) {
    where.name = { contains: filters.name, mode: "insensitive" };
  }
  if (filters.email) {
    where.email = { contains: filters.email, mode: "insensitive" };
  }
  if (filters.address) {
    where.address = { contains: filters.address, mode: "insensitive" };
  }
  if (filters.role) {
    where.role = filters.role;
  }
  return where;
}

async function createUserByAdmin(name, email, password, address, role) {
  return await prisma.user.create({
    data: { name, email, password, address, role },
  });
}

async function createStore({ name, email, address, ownerId }) {
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner || owner.role != "STORE_OWNER")
    throw new Error("Invalid store owner");

  const storeCheck = await prisma.store.findUnique({ where: { email } });
  if (storeCheck) throw new Error("Store email already exists");

  return await prisma.store.create({
    data: {
      name,
      email,
      address,
      ownerId,
    },
  });
}

async function getDashboardStats() {
  const totalUsers = await prisma.user.count();
  const totalStores = await prisma.store.count();
  const totalRatings = await prisma.rating.count();
  return { totalUsers, totalStores, totalRatings };
}

async function getAllUsers(filters = {}) {
  const { field, order } = normalizeUserSort(
    filters.sortBy,
    filters.sortOrder
  );
  const page = Number(filters.page) > 0 ? Number(filters.page) : 1;
  const pageSize =
    Number(filters.pageSize) > 0 && Number(filters.pageSize) <= 100
      ? Number(filters.pageSize)
      : 20;
  const skip = (page - 1) * pageSize;

  const where = buildUserWhere(filters);

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
      skip,
      take: pageSize,
      orderBy: { [field]: order },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    data: users,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

async function getUserDetails(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      stores: {
        select: {
          id: true,
          name: true,
          ratings: {
            select: {
              rating: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  let ownerStats = null;
  if (user.role === "STORE_OWNER") {
    const allRatings = user.stores.flatMap((store) => store.ratings);
    const averageRating = allRatings.length
      ? Number.parseFloat(
          (
            allRatings.reduce((acc, item) => acc + item.rating, 0) /
            allRatings.length
          ).toFixed(2)
        )
      : null;

    ownerStats = {
      storeCount: user.stores.length,
      averageRating,
    };
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
    storeOwnerSummary: ownerStats,
  };
}

module.exports = {
  createUserByAdmin,
  createStore,
  getDashboardStats,
  getAllUsers,
  getUserDetails,
};
