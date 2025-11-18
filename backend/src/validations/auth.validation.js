const { z } = require("zod");

const passwordSchema = z
    .string()
    .min(8)
    .max(16)
    .regex(/[A-Z]/)
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/);

const userSignupSchema = z.object({
  name: z.string().min(20).max(60),
  address: z.string().max(400),
  password: passwordSchema,
  email: z.email(),
});

const userLoginSchema = z.object({
  email: z.email(),
  password: passwordSchema,
});

const passwordUpdateSchema = z.object({
  currentPassword: passwordSchema,
  newPassword: passwordSchema,
});

module.exports = {
  passwordSchema,
  userSignupSchema,
  userLoginSchema,
  passwordUpdateSchema,
};
