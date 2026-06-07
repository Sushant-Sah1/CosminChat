const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();

module.exports.searchuser = async function (req, res) {
  try {
    const { username } = req.body;
    const user = await prisma.users.findMany({
      where: {
        username: { contains: username },
      },
    });
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: "Error while searching usernames", error });
  }
};

module.exports.statuscheck = async function (req, res) {
  try {
    const { usercheck, profilecheck } = req.body;
    console.log(req.body);
    console.log("CHECKING IF U R FRIENDS");
    console.log(usercheck, profilecheck);
    const user = await prisma.friends.findFirst({
      where: {
        OR: [
          {
            userid1: usercheck,
            userid2: profilecheck,
          },
          {
            userid1: profilecheck,
            userid2: usercheck,
          },
        ],
      },
    });
    // console.log(user)
    if (user) {
      res.status(200).json({ details: user, state: user.status });
    } else {
      res.status(200).json({ details: user, state: "Declined" });
    }
  } catch (error) {
    res.status(400).json({ message: "Error while checking friends", error });
  }
};

module.exports.addfriend = async function (req, res) {
  try {
    const { sender, reciever } = req.body;
    const user = await prisma.friends.findFirst({
      where: {
        OR: [
          {
            userid1: sender,
            userid2: reciever,
          },
          {
            userid1: reciever,
            userid2: sender,
          },
        ],
      },
    });
    console.log("CHECKING-> HERE")
    console.log(user)
    if (user) {
      const update = await prisma.friends.update({
        where: {
          id: user.id,
        },
        data: {
          status: "Pending",
        },
      });
      const add = await prisma.friends.findUnique({
        where: {
          id: update.id,
        },
        include: {
          user1: true,
          user2: true,
        },
      });
      console.log(add)
      res.status(200).json({ details: add, state: "Pending" });
    } else {
      const user = await prisma.friends.create({
        data: {
          userid1: sender,
          userid2: reciever,
        },
      });
      const add = await prisma.friends.findUnique({
        where: {
          id: user.id,
        },
        include: {
          user1: true,
          user2: true,
        },
      });
      console.log("yo")
      console.log(add);
      res.status(200).json({ details: add, state: "Pending" });
    }
  } catch (error) {
    res.status(400).json({ message: "Error while checking friends", error });
  }
};

module.exports.removefriend = async function (req, res) {
  try {
    const { id } = req.body;
    console.log(id);
    const user = await prisma.friends.update({
      where: {
        id: id,
      },
      data: {
        status: "Declined",
      },
    });
    res.status(200).json({ state: "Declined" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "Error while checking friends", error });
  }
};

module.exports.searchfriends = async function (req, res) {
  try {
    const { id } = req.body;
    console.log("ID TO BE SEARCHED IS", id);
    const user = await prisma.friends.findMany({
      where: {
        OR: [
          {
            userid1: id,
          },
          {
            userid2: id,
          },
        ],
        AND: [{ status: "Accepted" }],
      },
      include: {
        user1: true,
        user2: true,
      },
    });
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: "Error while checking friends", error });
  }
};

module.exports.prevmessages = async function (req, res) {
  try {
    const { directchatid } = req.body;
    console.log(directchatid);
    console.log("GETTING PREV MESSAGES BRO");
    const messages = await prisma.directchat.findMany({
      where: {
        friendid: directchatid,
      },
      include: {
        user: true,
      },
    });
    console.log(messages);
    res.status(200).json(messages);
  } catch (error) {
    console.log("ERRROR", error);
    res
      .status(400)
      .json({ message: "Error Fecthing Previous Messages", error });
  }
};

module.exports.savedirectmessage = async function ({
  message,
  userid,
  directchatid,
}) {
  const messages = await prisma.directchat.create({
    data: { message, friendid: directchatid, userid },
  });
  console.log(messages);
  const newmessage = await prisma.directchat.findUnique({
    where: {
      id: messages.id,
      userid,
    },
    include: {
      user: true,
    },
  });
  return newmessage;
};

module.exports.getrequests = async function (req, res) {
  try {
    const { id } = req.body;
    console.log("REQUESTS ARE FOR", id);
    const user = await prisma.friends.findMany({
      where: {
        OR: [
          {
            userid1: id,
          },
          {
            userid2: id,
          },
        ],
        AND: [{ status: "Pending" }],
      },
      include: {
        user1: true,
        user2: true,
      },
    });
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: "Error while fetching requests", error });
  }
};

module.exports.acceptrequests = async function (req, res) {
  try {
    const { id } = req.body;
    console.log(id);
    const user = await prisma.friends.update({
      where: {
        id: id,
      },
      data: {
        status: "Accepted",
      },
    });
    const add = await prisma.friends.findUnique({
      where: {
        id: user.id,
      },
      include: {
        user1: true,
        user2: true,
      },
    });
    res.status(200).json({ add: add, state: "Accepted" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "Error while checking friends", error });
  }
};

module.exports.declinerequests = async function (req, res) {
  try {
    const { id } = req.body;
    console.log(id);
    const user = await prisma.friends.update({
      where: {
        id: id,
      },
      data: {
        status: "Declined",
      },
    });
    res.status(200).json({ state: "Declined" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "Error while checking friends", error });
  }
};
