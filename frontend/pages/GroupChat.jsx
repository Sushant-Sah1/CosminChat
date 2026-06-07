import axios from "axios";
import React, { useRef } from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import io from "socket.io-client";
import { setgroupdetail } from "../features/groupdetails";
import { setisadmin } from "../features/isadmin";
import { setismember } from "../features/ismember";
import { setisowner } from "../features/isowner";
import { setuserdetail } from "../features/userdetails";
import Cookies from "js-cookie";

const GroupChat = () => {
  const [prevmessages, setprevmessages] = useState([]);
  const messageref = useRef("");
  const groupdetail = useSelector((state) => state.groupdetail.value);
  const userdetail = useSelector((state) => state.userdetail.value);
  console.log(groupdetail);
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate("");
  console.log(groupdetail, userdetail);

  async function handleprevmessages(x) {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/groups/prevmessages",
        {
          groupid: x.id,
        }
      );
      console.log(data);
      setprevmessages(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function handlesendingmessage() {
    socketRef.current.emit("sendmessage", {
      message: messageref.current.value,
      groupid: groupdetail.id,
      userid: userdetail.id,
    });
    messageref.current.value = "";
  }

  async function getgroupdetailaftereload() {
    let data;
    let xdata;
    try {
      data = await axios.post(
        "http://localhost:4444/api/cookie/group",
        {},
        { withCredentials: true }
      );
      console.log("RELAOD");
      console.log(data.data);
      dispatch(setgroupdetail(data.data));
      dispatch(setisadmin(data.data.admin));
      dispatch(setismember(data.data.member));
      dispatch(setisowner(data.data.owner));
      handleprevmessages(data.data);
    } catch (error) {
      console.log(error);
    }
    try {
      xdata = await axios.post(
        "http://localhost:4444/api/cookie/user",
        {},
        { withCredentials: true }
      );
      console.log("RELAO2D");
      console.log(xdata.data);
      dispatch(setuserdetail(xdata.data));
    } catch (error) {
      console.log(error);
    }
    wscon(data.data, xdata.data);
  }

  async function wscon(data, xdata) {
    console.log("connecting to socket");
    socketRef.current = io("http://localhost:4444", {
      extraHeaders: {
        groupid: data.id,
        userid: xdata.id,
      },
    });
    socketRef.current.on("connect", () => {
      console.log("Socket connected");
    });

    socketRef.current.on("message", (message) => {
      console.log(message);
      setprevmessages((prevdata) => {
        return [...prevdata, message];
      });
    });
    socketRef.current.on("joinmessage", (message) => {
      console.log("prev message:", message);
      setprevmessages((prevdata) => {
        return [...prevdata, message];
      });
    });
    socketRef.current.on("leftmessage", (message) => {
      console.log("prev message:", message);
      setprevmessages((prevdata) => {
        return [...prevdata, message];
      });
    });
    
    // socketRef.current.on("onlinemessage", (message) => {
    //   console.log("prev message:", message);
    // });
    socketRef.current.on("groupdataupdate", (message) => {
      console.log("update:", message);
      dispatch(setgroupdetail(message));
    });
    socketRef.current.on("kicked", (message) => {
      console.log(message);
      if (userdetail.id == message) {
        dispatch(setgroupdetail({}));
        socketRef.current.disconnect();
        navigate("/dashboard");
      }
    });
  }

  useEffect(() => {
    console.log("HEHHAHAH")
    console.log(groupdetail, userdetail);
    console.log(Object.keys(groupdetail).length === 0);
    if (Object.keys(groupdetail).length === 0) {
      getgroupdetailaftereload();
    } else {
      handleprevmessages(groupdetail);
      wscon(groupdetail, userdetail);
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      console.log("Tab is about to close!");
      console.log(groupdetail);
      console.log(userdetail);
      socketRef.current.emit("setoffline", { groupdetail, userdetail });
      // dispatch(setgroupdetail({}));
      socketRef.current.disconnect();
      // Cookies.remove("groupcookie");
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return (
    <>
      <div className="bg-gray-800 text-cyan-100 flex justify-between p-4">
        <div>GroupChat</div>
        <div className="flex gap-16">
          <button
            className="text-red-600"
            onClick={() => {
              socketRef.current.emit("setoffline", { groupdetail, userdetail });
              dispatch(setgroupdetail({}));
              socketRef.current.disconnect();
              Cookies.remove("groupcookie");
              navigate("/dashboard");
            }}
          >
            Go Back To Dashboard
          </button>
          <button
            onClick={() => {
              socketRef.current.disconnect();
              navigate("/groupoverview");
            }}
          >
            See Group Details
          </button>
        </div>
      </div>
      <div className="bg-gray-900 text-cyan-50 text-center p-3 mt-8">
        <div>
          <ul className="flex flex-col gap-4 mt-4 ">
            {prevmessages.map((v) => {
              console.log("MESSAGE Is", v);
              if (v.serversent) {
                return (
                  <li
                    key={v.id}
                    className="bg-gray-700 flex items-center justify-center w-[65vw] m-auto rounded-xl p-2"
                  >
                    <div className="text-center w-full">{v.message}</div>
                  </li>
                );
              } else if (userdetail.id == v.user.id) {
                return (
                  <li
                    key={v.id}
                    className="bg-black flex align-baseline w-[65vw] m-auto rounded-xl items-center p-4 flex-row-reverse"
                  >
                    <div className="flex flex-row-reverse gap-4">
                      <img
                        src={v.user ? v.user.profilepicture : null}
                        alt={v.user ? v.user.username : null}
                        style={{
                          width: "60px",
                          height: "60px",
                          objectFit: "cover",
                          borderRadius: "50%",
                          border: "2px solid #ddd",
                          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                        }}
                      />
                      <div>
                        <div className="text-right">
                          {v.user ? v.user.username : null}
                        </div>
                        <div className="text-right">{v.message}</div>
                      </div>
                    </div>
                  </li>
                );
              }
              return (
                <li
                  key={v.id}
                  className="bg-gray-800 gap-8 flex align-baseline w-[65vw] m-auto rounded-xl items-center p-4 "
                >
                  <div className="flex gap-4">
                    <img
                      src={v.user ? v.user.profilepicture : null}
                      alt={v.user ? v.user.username : null}
                      style={{
                        width: "60px",
                        height: "60px",
                        objectFit: "cover",
                        borderRadius: "50%",
                        border: "2px solid #ddd",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                      }}
                    />
                    <div>
                      <div className="text-left">
                        {v.user ? v.user.username : null}
                      </div>
                      <div className="text-left">{v.message}</div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="bg-black flex align-baseline w-[65vw] m-auto rounded-xl items-center p-2 mt-4 gap-2">
          <input
            type="text"
            placeholder="Enter Message ..."
            ref={messageref}
            className="w-[95%] bg-gray-900 rounded-xl"
          />
          <button
            className="w-[5%] bg-blue-600 rounded-xl"
            onClick={() => {
              handlesendingmessage();
            }}
          >
            Send
          </button>
        </div>
      </div>
    </>
  );
};

export default GroupChat;
