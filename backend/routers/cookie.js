const express = require("express");
const { usercookie, groupcookie } = require("../controllers/cookieController");
const router = express.Router();

router.post("/user", usercookie);
router.post('/group',groupcookie)

module.exports=router
