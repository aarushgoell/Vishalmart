const { z } = require("zod");

const storeCreateSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.email(),
  address: z.string().max(400),
  ownerId: z.string().uuid(),
});

module.exports = {
  storeCreateSchema,
};
