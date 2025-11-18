const {
  findUserByEmail,
  hashPassword,
  createUser,
  loginUser,
  updatePassword,
} = require("../services/auth.service");
const {
  userSignupSchema,
  passwordUpdateSchema,
} = require("../validations/auth.validation");

async function signUpController(req, res) {
  try {
    const { name, email, password, address } = req.body;

    const result = userSignupSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Data is invalid",
      });
    }

    const userExist = await findUserByEmail(email);

    if (userExist) {
      return res.status(409).json({
        message: "User already exist",
      });
    }

    const hashPass = await hashPassword(password);

    const newUser = await createUser(name, email, hashPass, address);

    return res.status(201).json({
      message: "User Created Successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({
      message: "There is some error",
    });
  }
}

async function loginController(req, res) {
  try {
    const { email, password } = req.body;

    const isLogin = await loginUser(email, password);

    return res.status(200).json({
      token: isLogin.token,
      user: {
        id: isLogin.user.id,
        name: isLogin.user.name,
        email: isLogin.user.email,
        role: isLogin.user.role,
      },
    });
  } catch (err) {
    res.status(401).json({
      message: err.message,
    });
  }
}

async function updatePasswordController(req, res) {
  try {
    const payload = req.body;

    const validate = passwordUpdateSchema.safeParse(payload);
    if (!validate.success) {
      return res.status(400).json({
        message: "Password format is invalid",
      });
    }

    await updatePassword(req.user.id, payload);

    return res.status(200).json({
      message: "Password updated successfully",
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
}

module.exports = {
  signUpController,
  loginController,
  updatePasswordController,
};
