const { z } = require("zod");

const adminCreateUserSchema = z.object({
  name: z.string().min(20).max(60),
  address: z.string().max(400),
  password: z
    .string()
    .min(8)
    .max(16)
    .regex(/[A-Z]/)
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/),
  email: z.email(),
  role: z.enum(["USER", "ADMIN", "STORE_OWNER"]),
});

module.exports = {
  adminCreateUserSchema,
};
