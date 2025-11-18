const { z } = require("zod");

const ratingCreateSchema = z.object({
  storeId: z.string().uuid(),
  rating: z.coerce.number().min(1).max(5),
});

module.exports = {
  ratingCreateSchema,
};
