const prisma = require("../prisma");

async function createRating(userId, storeId, rating) {
  const storeFind = await prisma.store.findUnique({ where: { id: storeId } });
  if (!storeFind) throw new Error("Store doesnt exist");

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be an integer between 1 and 5");
  }

  const ratingCheck = await prisma.rating.findFirst({
    where: { userId, storeId },
  });

  if (ratingCheck) {
    return await prisma.rating.update({
      where: { id: ratingCheck.id },
      data: { rating },
    });
  }

  return await prisma.rating.create({
    data: { userId, storeId, rating },
  });
}

module.exports = {
  createRating,
};
