const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();

module.exports.updateprofile = async function (req, res) {
  try {
    const { userid, data } = req.body;
    const updateddata = await prisma.users.update({
      where: {
        id: userid,
      },
      data
    });
    console.log(updateddata);
    res.status(201).json(updateddata);
  } catch (error) {
    res.status(400).json({ message: "Error Updatiing User Profile", error });
  }
};