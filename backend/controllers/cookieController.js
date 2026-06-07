const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();

module.exports.usercookie = async function (req, res) {
  console.log("COOKIE DATA IS HERE");
  console.log(req.cookies);
  console.log("YOOOOOOOO");
  try {
    console.log("nh");
    const user = await prisma.users.findUnique({
      where: {
        id: Number(req.cookies.usercookie),
      },
    });
    console.log("nh");
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: "Wrong Cookie", error });
  }
};

module.exports.groupcookie = async function (req, res) {
  //   console.log("COOKIE DATA IS HERE");
  //   console.log(req.cookies);
  //   res.status(200).json(req.cookies.groupcookie);
  console.log("COOKIE DATA IS HERE");
  console.log(req.cookies);
  const group = await prisma.group.findUnique({
    where: {
      id: req.cookies.groupcookie,
    },
  });
  res.status(200).json(group);
};
