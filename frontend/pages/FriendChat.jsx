import axios from "axios";
import React, { useRef } from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import io from "socket.io-client";
import { setdirectchatid } from "../features/directchatid";
import Call from "../pages/Call.jsx";
import Peer from "peerjs";

const FriendChat = () => {
  console.log("RELOAD");

  const [prevmessages, setprevmessages] = useState([]);
  const messageref = useRef("");
  const directchatid = useSelector((state) => state.directchatid.value);
  const userdetail = useSelector((state) => state.userdetail.value);
  const socketRef = useRef(null);
  const PeerRef = useRef(null);
  const PeerIdRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate("");
  const [cancall, setcancall] = useState(false);
  const [ready, setReady] = useState(false);

  async function handleprevmessages(x) {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/prevmessages",
        {
          directchatid: x.id,
        },
      );
      setprevmessages(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function handlesendingmessage() {
    socketRef.current.emit("senddirectmessage", {
      message: messageref.current.value,
      directchatid: directchatid.id,
      userid: userdetail.id,
    });
    messageref.current.value = "";
  }

  async function wscon(data, xdata) {
    console.log("wsconning");
    socketRef.current = io("http://localhost:4444", {
      extraHeaders: {
        directchatid: data.id,
        userid: xdata.id,
        peerid: PeerIdRef.current,
      },
    });

    socketRef.current.on("message", (message) => {
      console.log(message);
      setprevmessages((prevdata) => {
        return [...prevdata, message];
      });
    });
    socketRef.current.on("settingcancall", (message) => {
      console.log(message)
      setcancall(message);
    });

    socketRef.current.on("connect", () => {});

    setReady(true);
  }
  async function peercon() {
    PeerRef.current = new Peer({
      host: "localhost",
      port: 9000,
      path: "/peerjs",
      secure: false,
    });
    PeerRef.current.on("open", function (id) {
      PeerIdRef.current = id;
      console.log("PEER CONNECTED TO SERVER");
      console.log("My peer ID is: " + id);
      wscon(directchatid, userdetail);
    });
  }

  useEffect(() => {
    handleprevmessages(directchatid);
    peercon();
  }, []);

  return (
    <>
      <Call
        cancall={cancall}
        setcancall={setcancall}
        socketRef={socketRef}
        PeerRef={PeerRef}
        ready={ready}
      />
      <div className="bg-gray-900 text-cyan-50 text-center p-3 mt-8">
        <div>
          <ul className="flex flex-col gap-4 mt-4 ">
            {prevmessages.map((v) => {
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
              } else {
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
              }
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

export default FriendChat;
