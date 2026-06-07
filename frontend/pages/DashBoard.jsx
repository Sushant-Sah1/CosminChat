import axios from "axios";
import React from "react";
import { use } from "react";
import { useEffect } from "react";
import { useState } from "react";
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { setgroupdetail } from "../features/groupdetails";
import { setuserdetail } from "../features/userdetails";
import { setisadmin } from "../features/isadmin";
import { setisowner } from "../features/isowner";
import { setismember } from "../features/ismember";
import YourGroups from "./YourGroups";
import PrivateGroups from "./PrivateGroups";
import PublicGroups from "./PublicGroups";
import DirectMessages from "./DirectMessages";

const DashBoard = () => {
  const createref = useRef("");
  const searchref = useRef("");
  const joinref = useRef("");
  const userdetail = useSelector((state) => state.userdetail.value);
  const [joinedgroups, setjoinedgroups] = useState([]);
  const [closesearch, setclosesearch] = useState(true);
  const [searchresult, setsearchresult] = useState([]);
  const navigate = useNavigate("");
  const dispatch = useDispatch();
  const [tab, settab] = useState("YourGroup");
  console.log(userdetail);

  async function handlecreate() {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/groups/creategroup",
        {
          groupname: createref.current.value,
          makerid: userdetail.id,
        }
      );
      console.log(joinedgroups);
      console.log(data);
      setjoinedgroups([...joinedgroups, data.data]);
      createref.current.value = "";
    } catch (error) {
      console.log(error);
    }
  }

  async function handleAuthorization(v) {
    console.log('sending data',v)
    try {
      const data = await axios.post(
        "http://localhost:4444/api/member/checkmember",
        {
          mid:v.id
        },
        { withCredentials: true }
      );
      console.log(data)
      console.log(joinedgroups);
      if (data.data) {
        console.log("ALLOWED I AM");
        dispatch(setgroupdetail(v.group));
        dispatch(setisadmin(v.admin));
        dispatch(setismember(v.member));
        dispatch(setisowner(v.owner));
        navigate("/groupchat");
      } else {
        console.log(" NOT ALLOWED I NOT ALLOWED");
        navigate("/UnAthorized");
      }
      console.log(data);
    } catch (error) {
      console.log(error);
    }
  }

  async function handlejoin(groupid) {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/groups/joingroup",
        {
          groupid,
          userid: userdetail.id,
          username: userdetail.username,
        }
      );
      console.log(joinedgroups);
      console.log(data);
      setjoinedgroups([...joinedgroups, data.data]);
    } catch (error) {
      if (error.response.data.MSG == "Group has been made private"){
        navigate("/UnAthorized");
      }
        console.log(error);
    }
  }

  async function handlejoinedgroups(x) {
    console.log(x)
    console.log(x.id);
    try {
      const data = await axios.post(
        "http://localhost:4444/api/groups/joinedgroups",
        {
          userid: x.id,
        }
      );
      console.log(joinedgroups);
      console.log(data);
      setjoinedgroups(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function getuserdetailaftereload() {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/cookie/user",
        {},
        { withCredentials: true }
      );
      console.log('RELAOD')
      console.log(data.data);
      dispatch(setuserdetail(data.data))
      handlejoinedgroups(data.data);
    } catch (error) {
      console.log(error.response.data.message);
      navigate("/");
    }
  }

  useEffect(() => {
    console.log("uo")
    console.log(userdetail);
    console.log(Object.keys);
    console.log(Object.keys(userdetail).length === 0);
    if (Object.keys(userdetail).length === 0) {
      getuserdetailaftereload()
    } else {
      handlejoinedgroups(userdetail);
    }
    
  }, []);
  return (
    <>
      <div className="bg-gray-800 text-cyan-100 flex justify-between p-4">
        <div>DashBoard</div>
        <div className="flex gap-16">
          <button
            className="text-red-600"
            onClick={() => {
              dispatch(setuserdetail({}));
              navigate("/");
            }}
          >
            LogOut
          </button>
          <button
            onClick={() => {
              navigate("/profilepage");
            }}
          >
            Customize Profile
          </button>
          <button
            onClick={() => {
              settab("DirectMessages");
            }}
          >
            Direct Messages
          </button>
          <button
            onClick={() => {
              settab("YourGroup");
            }}
          >
            Your Groups
          </button>
          <button
            onClick={() => {
              settab("PrivateGroup");
            }}
          >
            Private Groups
          </button>
          <button
            onClick={() => {
              settab("PublicGroup");
            }}
          >
            Public Groups
          </button>
        </div>
      </div>

      {tab == "DirectMessages" && (
        <>
          <DirectMessages />
        </>
      )}
      {tab == "YourGroup" && (
        <>
          <YourGroups
            joinedgroups={joinedgroups}
            handleAuthorization={handleAuthorization}
            createref={createref}
            handlecreate={handlecreate}
          />
        </>
      )}
      {tab == "PrivateGroup" && (
        <>
          <PrivateGroups handlejoin={handlejoin} joinref={joinref} />
        </>
      )}
      {tab == "PublicGroup" && (
        <>
          <PublicGroups handlejoin={handlejoin} />
        </>
      )}
    </>
  );
};

export default DashBoard;
