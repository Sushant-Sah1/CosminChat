const express = require("express");
const { searchuser, statuscheck, addfriend, removefriend, searchfriends, prevmessages, getrequests, acceptrequests, declinerequests } = require("../controllers/friendsController");
const router = express.Router();

router.post("/searchuser",searchuser );
router.post("/checkstatus", statuscheck);
router.post("/addfriend", addfriend);
router.post("/removefriend", removefriend);
router.post("/searchfriends", searchfriends);
router.post("/prevmessages", prevmessages);
router.post("/getrequests", getrequests);
router.post("/acceptrequests", acceptrequests);
router.post("/declinerequests", declinerequests);

module.exports=router
