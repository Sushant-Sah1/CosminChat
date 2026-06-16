require("dotenv").config();
const express = require("express");
const cookieparser = require("cookie-parser");
const PORT = process.env.PORT || 4444;
const http = require("http");
const { Server } = require("socket.io");
const { PeerServer } = require("peer");
const app = express();
const server = http.createServer(app);
const cors = require("cors");
const { savemessage } = require("./controllers/messageController");
const {
  setonline,
  setoffline,
  kickmember,
  makemember,
  makeadmin,
  makeowner,
} = require("./controllers/memberController");
const { savedirectmessage } = require("./controllers/friendsController");
const io = new Server(server, { cors: { origin: "http://localhost:5173" } });
const peerserver = PeerServer({ port: 9000, path: "/peerjs" });

module.exports = io;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded());
app.use(cookieparser());

app.use("/api/auth", require("./routers/auth"));
app.use("/api/groups", require("./routers/groups"));
app.use("/api/userprofile", require("./routers/userprofile"));
app.use("/api/member", require("./routers/member"));
app.use("/api/cookie", require("./routers/cookie"));
app.use("/api/friends", require("./routers/friends"));

var call = {
  // chatid :{user1: ,user2:}
};

var callvid = {
  // chatid :{user1: ,user2:}
};

var callaud = {
  // chatid :{user1: ,user2:}
};

io.on("connection", async (socket) => {
  console.log(socket.handshake.headers);
  console.log("YOLO");
  console.log(socket.handshake.headers.groupid);
  console.log("headers^");
  const userid = Number(socket.handshake.headers["userid"]);
  const groupid = socket.handshake.headers["groupid"];
  const directchatid = socket.handshake.headers["directchatid"];
  const peerid = socket.handshake.headers["peerid"];
  if (groupid) {
    socket.join(groupid);
    setonline(userid, groupid, io);
  } else {
    console.log("DIRECT CONNECTION ADDED PERSON");
    socket.join(directchatid);
    console.log(peerid, userid, directchatid);
    if (!call[directchatid]) {
      call[directchatid] = {};
    }
    call[directchatid][userid] = peerid;
    var tr = Object.keys(call[directchatid]).length == 2;
    console.log(tr);
    for (i of Object.values(call[directchatid])) {
      if (!i) {
        tr = false;
      }
    }
    if (tr) {
      io.to(directchatid).emit("settingcancall", true);
    } else {
      io.to(directchatid).emit("settingcancall", false);
    }
    console.log(call[directchatid]);
  }

  socket.on("sendmessage", async (data) => {
    console.log(data);
    let s = await savemessage(data);

    io.to(data.groupid).emit("message", s);
  });

  socket.on("senddirectmessage", async (data) => {
    console.log(data);
    let s = await savedirectmessage(data);

    io.to(data.directchatid).emit("message", s);
  });

  socket.on("kickamember", async (data) => {
    kickmember(data, io);
  });

  socket.on("makemember", async (data) => {
    console.log("calling making a member here");
    makemember(data, io);
  });

  socket.on("makeadmin", async (data) => {
    console.log("calling making a admin here");
    makeadmin(data, io);
  });

  socket.on("makeowner", async (data) => {
    console.log("calling making a admin here");
    makeowner(data, io);
  });

  socket.on("setoffline", async (data) => {
    console.log("SETTING OFFLINE");
    console.log(data);
    setoffline(Number(data.userdetail.id), data.groupdetail.id, io);
  });

  // socket.on("placingcallid", async (data) => {
  //   console.log(data);
  //   const { directchatid, userid, callid } = data;
  //   if (!call[directchatid]) {
  //     call[directchatid] = [];
  //   }
  //   console.log("ADDING A CAALLID");
  //   var f = true;
  //   for (let i of call[directchatid]) {
  //     if (i.userid == userid) {
  //       f = false;
  //       break;
  //     }
  //   }
  //   if (f) {
  //     call[directchatid].push({ userid, callid });
  //   }

  //   console.log("add callid", call);
  // });

  // socket.on("displacingcallid", async (data) => {
  //   console.log(data);
  //   const { directchatid, userid } = data;
  //   console.log(directchatid, userid);
  //   console.log("Removing A CAALLID");
  //   call[directchatid] = call[directchatid].filter((v) => {
  //     console.log("element", v);
  //     return v.userid != userid;
  //   });

  //   console.log("remove callid", call);
  // });

  // socket.on("checkifcall", async (data) => {
  //   const { directchatid } = data;
  //   console.log(directchatid);
  //   console.log("Checking A CAALLID");
  //   var x = call[directchatid].length;
  //   console.log(x);
  //   socket.emit("cancall", { data: x == 2, ids: call[directchatid] });
  // });

  // socket.on("Decline", async (data) => {
  //   const { directchatid } = data;
  //   console.log(directchatid);
  //   console.log("DECLINED");
  //   io.to(directchatid).emit("Decline");
  // });

  // socket.on("EndCall", async (data) => {
  //   const { directchatid } = data;
  //   console.log(directchatid);
  //   console.log("CALL WAS ENDED");
  //   io.to(directchatid).emit("EndCall");
  // });

  socket.on("getpeerids", async (data) => {
    console.log("GETIING IDS");
    console.log(data.directchatid.id);
    const dcid = data.directchatid.id;
    socket.emit("givingids", call[dcid]);
    if (!callvid[dcid]) {
      callvid[dcid] = {};
    }
    if (!callaud[dcid]) {
      callaud[dcid] = {};
    }
    for (var i of Object.keys(call[dcid])) {
      if (!(i in callaud[dcid])) callaud[dcid][i] = false;
      if (!(i in callvid[dcid])) callvid[dcid][i] = false;
    }
  });

  socket.on("togglevid", async (data) => {
    // console.log(data.userdetail);
    // console.log(data.directchatid);
    const uid = data.userdetail.id;
    const dcid = data.directchatid.id;
    callvid[dcid][uid] = !callvid[dcid][uid];
    console.log(uid, dcid);

    // console.log(data.directchatid.id);
    io.to(dcid).emit("togcmd", { video: callvid[dcid], audio: callaud[dcid] });
  });

  socket.on("toggleaud", async (data) => {
    // console.log(data.userdetail);
    // console.log(data.directchatid);
    const uid = data.userdetail.id;
    const dcid = data.directchatid.id;
    callaud[dcid][uid] = !callaud[dcid][uid];
    console.log(uid, dcid);

    // console.log(data.directchatid.id);
    io.to(dcid).emit("togcmd", { video: callvid[dcid], audio: callaud[dcid] });
  });

  socket.on("decline", async (data) => {
    const dcid = data.directchatid.id;
    io.to(dcid).emit("declinec");
  });

  socket.on("endcall", async (data) => {
    // console.log(data.userdetail);
    // console.log(data.directchatid);
    const dcid = data.directchatid.id;
    for (var i of Object.keys(call[data.directchatid.id])) {
      callaud[data.directchatid.id][i] = false;
      callvid[data.directchatid.id][i] = false;
    }
    io.to(dcid).emit("endcmd");
  });

  socket.on("disconnectdirectchar", async (data) => {
    const { directchatid, userid } = data;
    // console.log("DISCONNETINGING");
    // console.log(call[directchatid]);
    call[directchatid][userid] = undefined;
    // console.log(call[directchatid]);
    // console.log(data);
    var tr = Object.keys(call[directchatid]).length == 2;
    // console.log(tr);
    // console.log(Object.values(call[directchatid]))
    for (i of Object.values(call[directchatid])) {
      // console.log(i, undefined, i == undefined);
      if (i == undefined) {
        tr = false;
      }
    }
    // console.log(tr)
    if (tr) {
      io.to(directchatid).emit("settingcancall", true);
    } else {
      io.to(directchatid).emit("settingcancall", false);
    }
    console.log(call[directchatid]);
  });

  socket.on("disconnect", async () => {
    console.log("some is disconnected");
  });
});

server.listen(PORT, () => {
  console.log("http://localhost:" + PORT);
});
