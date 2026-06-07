const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();

module.exports.login = async function (req, res) {
  try {
    console.log(req.body, "body");
    const { email, password } = req.body;
    const user = await prisma.users.findUnique({
      where: {
        email,
      },
    });
    console.log(user);
    if (user.password == password) {
      console.log('seding cookie')
      res.cookie("usercookie", user.id, {
        httpOnly: false,
        secure: false,
        sameSite: "lax",
        maxAge: 86400000,
      });
      res.status(200).json(user);
    } else {
      res.status(400).json({ message: "Wrong Credentials" });
    }
  } catch (error) {
    res.status(400).json({ message: "Email Doesnt Exist", error });
  }
};

module.exports.signup = async function (req, res) {
  try {
    console.log(req.body, "body");
    const { email, username, password } = req.body;
    const newuser = await prisma.users.create({
      data: {
        email,
        username,
        password,
      },
    });
    res.cookie("usercookie", newuser.id, {
      httpOnly: false,
      secure: false,
      sameSite: "lax",
      maxAge: 86400000,
    });
    res.status(200).json(newuser);
  } catch (error) {
    res.status(400).json({ message: "Signup failed", error });
  }
};
