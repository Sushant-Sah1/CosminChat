import React, { useEffect, useRef, useState } from "react";
import GroupSettings from "./GroupSettings";
import GroupSettingsEdit from "./GroupSettingsEdit";
import Members from "./Members";
import { useNavigate } from "react-router";
import io from "socket.io-client";
import { useDispatch, useSelector } from "react-redux";
import { setgroupdetail } from "../features/groupdetails";
import axios from "axios";
import { setisadmin } from "../features/isadmin";
import { setismember } from "../features/ismember";
import { setisowner } from "../features/isowner";
import { setuserdetail } from "../features/userdetails";

const GroupOverview = () => {
  const dispatch = useDispatch();
  const [tab, settab] = useState("GroupSettings");
  const socketRef = useRef(null);
  const groupdetail = useSelector((state) => state.groupdetail.value);
  const ismember = useSelector((state) => state.ismember.value);
  const userdetail = useSelector((state) => state.userdetail.value);
  const [members, setmembers] = useState([]);
  const navigate = useNavigate("");
  console.log(userdetail, groupdetail);

  async function getmembers(x) {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/member/getmembers",
        {
          groupid: x.id,
        },
      );
      console.log(data);
      setmembers(data.data);
    } catch (error) {
      console.log(error);
    }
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

    socketRef.current.on("groupdataupdate", (message) => {
      console.log("update:", message);
      dispatch(setgroupdetail(message));
    });

    socketRef.current.on("setonline", (message) => {
      console.log("ONLINE GUY IS ", message);
      console.log("old members", members);
      let arr = members.map((v) => {});
      setmembers((prevmembers) => {
        return prevmembers.map((v) => {
          if (v.userid == message) {
            return {
              ...v,
              online: true,
            };
          }
          return v;
        });
      });
    });
    socketRef.current.on("setoffline", (message) => {
      console.log("ONLINE GUY IS ", message);
      console.log("old members", members);
      setmembers((prevmembers) => {
        return prevmembers.map((v) => {
          if (v.userid == message) {
            return {
              ...v,
              online: false,
            };
          }
          return v;
        });
      });
    });

    socketRef.current.on("newmember", (message) => {
      console.log("NEW MEMBER IS HERE BRO");
      setmembers((prevmembers) => [...prevmembers, message]);
    });

    socketRef.current.on("leftmessage", (message) => {
      console.log("LEFT NOOOOOOOO:", message);
      setmembers((prev) => {
        return prev.filter((v) => v.userid != message);
      });
    });

    socketRef.current.on("kicked", (message) => {
      console.log(message);
      if (userdetail.id == message) {
        dispatch(setgroupdetail({}));
        socketRef.current.disconnect({});
        navigate("/dashboard");
      }
      setmembers((prev) => {
        return prev.filter((v) => v.userid != message);
      });
    });
    socketRef.current.on("mademember", (message) => {
      console.log(message);
      if (userdetail.id == message) {
        
        dispatch(setisadmin(false));
        dispatch(setismember(true));
        settab("GroupSettings");
      }
      setmembers((prev) => {
        return prev.map((v) => {
          if (v.userid == message) {
            return { ...v, admin: false, member: true };
          }
          return v;
        });
      });
    });

    socketRef.current.on("madeadmin", (message) => {
      console.log(message);
      if (userdetail.id == message) {
        
        dispatch(setisadmin(true));
        dispatch(setismember(false));
        settab("GroupSettings");
      }
      setmembers((prev) => {
        return prev.map((v) => {
          if (v.userid == message) {
            return { ...v, admin: true, member: false };
          }
          return v;
        });
      });
    });

    socketRef.current.on("madeowner", (message) => {
      console.log(message);
      if (userdetail.id == message) {
        
        dispatch(setisadmin(false));
        dispatch(setisowner(true));
        settab("GroupSettings");
      }
      setmembers((prev) => {
        return prev.map((v) => {
          if (v.userid == message) {
            return { ...v, admin: false, owner: true };
          }
          return v;
        });
      });
    });
  }

  async function getgroupdetailaftereload() {
    let data;
    let xdata;
    try {
      data = await axios.post(
        "http://localhost:4444/api/cookie/group",
        {},
        { withCredentials: true },
      );
      console.log("RELAOD");
      console.log(data.data);
      dispatch(setgroupdetail(data.data));
      dispatch(setisadmin(data.data.admin));
      dispatch(setismember(data.data.member));
      dispatch(setisowner(data.data.owner));
      // handleprevmessages(data.data);
    } catch (error) {
      console.log(error);
    }
    try {
      xdata = await axios.post(
        "http://localhost:4444/api/cookie/user",
        {},
        { withCredentials: true },
      );
      console.log("RELAO2D");
      console.log(xdata.data);
      dispatch(setuserdetail(xdata.data));
    } catch (error) {
      console.log(error);
    }
    getmembers(data.data);
    wscon(data.data, xdata.data);
  }

  useEffect(() => {
    console.log(groupdetail, userdetail);
    console.log(Object.keys(groupdetail).length === 0);
    if (Object.keys(groupdetail).length === 0) {
      getgroupdetailaftereload();
    } else {
      // handleprevmessages(groupdetail);
      getmembers(groupdetail);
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
        <div>GroupOverview</div>
        <div className="flex gap-16">
          <button
            className="text-red-600"
            onClick={() => {
              socketRef.current.emit("setoffline", { groupdetail, userdetail });
              // dispatch(setgroupdetail({}));
              socketRef.current.disconnect();
              navigate("/groupchat");
            }}
          >
            Back To Chat
          </button>
          <button
            onClick={() => {
              settab("GroupSettings");
            }}
          >
            GroupSettings
          </button>
          {!ismember && (
            <>
              <button
                onClick={() => {
                  settab("GroupSettingsEdit");
                }}
              >
                GroupSettingsEdit
              </button>
            </>
          )}
          <button
            onClick={() => {
              settab("Members");
            }}
          >
            Members
          </button>
        </div>
      </div>

      <div>
        {tab == "GroupSettings" && <GroupSettings socketRef={socketRef} />}
        {tab == "GroupSettingsEdit" && (
          <GroupSettingsEdit socketRef={socketRef} />
        )}
        {tab == "Members" && (
          <Members socketRef={socketRef} members={members} />
        )}
      </div>
    </>
  );
};

export default GroupOverview;
