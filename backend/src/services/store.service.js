const prisma = require("../prisma");

const STORE_SORTABLE_FIELDS = new Set([
  "name",
  "email",
  "address",
  "createdAt",
  "updatedAt",
  "averageRating",
]);

function normalizeSort(sortBy, sortOrder) {
  const field = STORE_SORTABLE_FIELDS.has(sortBy) ? sortBy : "name";
  const order = sortOrder === "desc" ? "desc" : "asc";

  return { field, order };
}

function buildStoreWhere(filters = {}) {
  const clauses = [];
  if (filters.name) {
    clauses.push({
      name: { contains: filters.name, mode: "insensitive" },
    });
  }
  if (filters.email) {
    clauses.push({
      email: { contains: filters.email, mode: "insensitive" },
    });
  }
  if (filters.address) {
    clauses.push({
      address: { contains: filters.address, mode: "insensitive" },
    });
  }

  if (!clauses.length) return undefined;
  return { AND: clauses };
}

async function listStores(filters = {}, options = {}) {
  const {
    includeOwner = false,
    includeUserRatingFor = null,
    page = 1,
    pageSize = 20,
  } = options;
  const sortBy = filters.sortBy || "name";
  const sortOrder = filters.sortOrder || "asc";

  const normalizedPage = Number(page) > 0 ? Number(page) : 1;
  const normalizedPageSize =
    Number(pageSize) > 0 && Number(pageSize) <= 100 ? Number(pageSize) : 20;
  const skip = (normalizedPage - 1) * normalizedPageSize;

  const { field, order } = normalizeSort(sortBy, sortOrder);

  const storeWhere = buildStoreWhere(filters);

  const select = {
    id: true,
    name: true,
    email: true,
    address: true,
    createdAt: true,
    updatedAt: true,
  };

  if (includeOwner) {
    select.owner = {
      select: { id: true, name: true, email: true },
    };
  }

  const stores = await prisma.store.findMany({
    where: storeWhere,
    select,
    skip,
    take: normalizedPageSize,
    orderBy: field === "averageRating" ? undefined : { [field]: order },
  });

  const storeIds = stores.map((store) => store.id);

  const aggregates = storeIds.length
    ? await prisma.rating.groupBy({
        by: ["storeId"],
        where: { storeId: { in: storeIds } },
        _avg: { rating: true },
        _count: { rating: true },
      })
    : [];

  const aggregateMap = new Map();
  aggregates.forEach((item) => {
    aggregateMap.set(item.storeId, {
      averageRating:
        item._avg.rating !== null
          ? Number.parseFloat(item._avg.rating.toFixed(2))
          : null,
      ratingsCount: item._count.rating,
    });
  });

  let userRatingMap = new Map();
  if (includeUserRatingFor && storeIds.length) {
    const userRatings = await prisma.rating.findMany({
      where: {
        storeId: { in: storeIds },
        userId: includeUserRatingFor,
      },
      select: {
        storeId: true,
        rating: true,
      },
    });

    userRatingMap = new Map(
      userRatings.map((rating) => [rating.storeId, rating.rating])
    );
  }

  let formattedStores = stores.map((store) => {
    const aggregate = aggregateMap.get(store.id) || {
      averageRating: null,
      ratingsCount: 0,
    };

    return {
      ...store,
      averageRating: aggregate.averageRating,
      ratingsCount: aggregate.ratingsCount,
      userRating: includeUserRatingFor
        ? userRatingMap.get(store.id) ?? null
        : undefined,
    };
  });

  if (field === "averageRating") {
    formattedStores = formattedStores.sort((a, b) => {
      const first = a.averageRating ?? 0;
      const second = b.averageRating ?? 0;
      return order === "desc" ? second - first : first - second;
    });
  }

  const total = await prisma.store.count({ where: storeWhere });

  return {
    data: formattedStores,
    pagination: {
      page: normalizedPage,
      pageSize: normalizedPageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / normalizedPageSize)),
    },
  };
}

async function getRatingsForOwner(ownerId) {
  const stores = await prisma.store.findMany({
    where: { ownerId },
    include: {
      ratings: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return stores.map((store) => {
    const ratings = store.ratings || [];
    const averageRating = ratings.length
      ? Number.parseFloat(
          (
            ratings.reduce((acc, item) => acc + item.rating, 0) / ratings.length
          ).toFixed(2)
        )
      : null;

    return {
      id: store.id,
      name: store.name,
      address: store.address,
      averageRating,
      ratingsCount: ratings.length,
      ratings: ratings.map((rating) => ({
        id: rating.id,
        rating: rating.rating,
        submittedAt: rating.createdAt,
        user: rating.user,
      })),
    };
  });
}

module.exports = {
  listStores,
  getRatingsForOwner,
};
