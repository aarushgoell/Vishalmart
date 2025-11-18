const bcrypt = require("bcryptjs");
const prisma = require("../prisma");

const jwt = require("jsonwebtoken");
const {
  userLoginSchema,
  passwordUpdateSchema,
} = require("../validations/auth.validation");

async function hashPassword(password) {
  const salt = 10;
  const hashedPass = await bcrypt.hash(password, salt);

  return hashedPass;
}

async function findUserByEmail(email) {
  return await prisma.user.findUnique({ where: { email } });
}

async function createUser(name, email, password, address) {
  return await prisma.user.create({
    data: { name, email, password, address, role: "USER" },
  });
}

async function loginUser(email, password) {
  const validation = userLoginSchema.safeParse({ email, password });
  if (!validation.success) {
    throw new Error("Data is not valid");
  }

  const user = await findUserByEmail(email);

  if (!user) throw new Error("User doesn't exist");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Password is incorrect");
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  return {
    token,
    user,
  };
}

async function updatePassword(userId, payload) {
  const validation = passwordUpdateSchema.safeParse(payload);
  if (!validation.success) {
    throw new Error("Password inputs are invalid");
  }

  const { currentPassword, newPassword } = validation.data;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new Error("User not found");
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new Error("Current password is incorrect");
  }

  const hashedPassword = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return true;
}

module.exports = {
  hashPassword,
  findUserByEmail,
  createUser,
  loginUser,
  updatePassword,
};
