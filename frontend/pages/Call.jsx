import axios from "axios";
import React, { useRef } from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import io from "socket.io-client";
import { setdirectchatid } from "../features/directchatid";
import Peer from "peerjs";

const Call = ({ cancall, setcancall, socketRef, PeerRef, ready }) => {
  console.log("RELOADME");

  const directchatid = useSelector((state) => state.directchatid.value);
  const userdetail = useSelector((state) => state.userdetail.value);
  const dispatch = useDispatch();
  const navigate = useNavigate("");

  const [remoteStream, setremoteStream] = useState(null);
  const [localStream, setlocalStream] = useState(null);

  const [callingstate, setcallingstate] = useState("");

  const otherVideoref = useRef({});
  const selfVideoref = useRef({});
  const [selfvidon, setselfvidon] = useState(false);
  const [othervidon, setothervidon] = useState(false);

  const otheraudioref = useRef({});
  const selfaudioref = useRef({});
  const [selfaudioon, setselfaudioon] = useState(false);
  const [otheraudioon, setotheraudioon] = useState(false);

  const callref = useRef(null);

  const getUserMedia =
    navigator.getUserMedia ||
    navigator.webkitGetUserMedia ||
    navigator.mozGetUserMedia;

  async function getmediastream() {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    mediaStream.getVideoTracks()[0].enabled = false;
    mediaStream.getAudioTracks()[0].enabled = false;
    return mediaStream;
  }

  async function handlestartcall() {
    setcallingstate("calling");
    socketRef.current.emit("getpeerids", { directchatid });

    socketRef.current.off("givingids");
    socketRef.current.on("givingids", async (message) => {
      var x;
      console.log(message);
      console.log(Object.keys(message));
      for (var i of Object.keys(message)) {
        console.log(i, userdetail.id, i != userdetail.id);
        if (i != userdetail.id) {
          x = message[i];
        }
      }
      console.log("HI");
      console.log(x);
      setselfvidon(false);
      setselfaudioon(false);
      setothervidon(false);
      setotheraudioon(false);

      const mediaStream = await getmediastream();
      callref.current = PeerRef.current.call(x, mediaStream);

      console.log(mediaStream);
      callref.current.on("stream", (remoteStream) => {
        console.log("GETTING CONNECTED AND SETTING REMOTE MEDIA");
        setlocalStream(mediaStream);
        setremoteStream(remoteStream);

        setcallingstate("call");
      });
    });
  }

  useEffect(() => {
    if (!ready || !PeerRef.current) return;

    const handleIncomingCall = (call) => {
      callref.current = call;
      setcallingstate("gettingcall");
    };

    PeerRef.current.on("call", handleIncomingCall);
    return () => PeerRef.current.off("call", handleIncomingCall);
  }, [ready]);

  async function handleacceptcall() {
    console.log("SETTING MEDIA ");
    setselfvidon(false);
    setselfaudioon(false);
    setothervidon(false);
    setotheraudioon(false);
    const mediaStream = await getmediastream();

    console.log("SETTING SELF");

    console.log("ANSWERING THE CALL");
    callref.current.answer(mediaStream);
    callref.current.on("stream", (remoteStream) => {
      console.log("GETTING CONNECTED AND SETTING REMOTE MEDIA");
      setlocalStream(mediaStream);
      setremoteStream(remoteStream);

      setcallingstate("call");
    });
  }

  function handletogglevid() {
    socketRef.current.emit("togglevid", { directchatid, userdetail });
  }

  function handletoggleAudio() {
    socketRef.current.emit("toggleaud", { directchatid, userdetail });
  }

  useEffect(() => {
    if (!ready || !socketRef.current) return;

    const handleTogCmd = (message) => {
      console.log(message);
      for (var i of Object.keys(message["audio"])) {
        if (userdetail.id == i) {
          if (!localStream) continue;
          localStream.getAudioTracks()[0].enabled = message["audio"][i];
          setlocalStream(localStream);
        } else {
          if (!remoteStream) continue;
          remoteStream.getAudioTracks()[0].enabled = message["audio"][i];
          setremoteStream(remoteStream);
        }
      }
      for (var i of Object.keys(message["video"])) {
        if (userdetail.id == i) {
          if (!localStream) continue;
          localStream.getVideoTracks()[0].enabled = message["video"][i];
          setlocalStream(localStream);
        } else {
          if (!remoteStream) continue;
          remoteStream.getVideoTracks()[0].enabled = message["video"][i];
          setremoteStream(remoteStream);
        }
      }
    };

    socketRef.current.on("togcmd", handleTogCmd);
    return () => socketRef.current.off("togcmd", handleTogCmd);
  }, [ready, localStream, remoteStream]);

  function stopStream(stream) {
    if (!stream) return;
    stream.getTracks().forEach((track) => {
      track.stop();
    });
  }

  async function handleendcall() {
    // console.log("YO");
    socketRef.current.emit("endcall", { directchatid });
  }

  async function handledeclinecall() {
    // console.log("YO");
    socketRef.current.emit("decline", { directchatid });
  }

  useEffect(() => {
    if (!ready || !socketRef.current) return;

    const handledecline = () => {
      stopStream(localStream);
      if (callref.current) {
        callref.current.close();
        callref.current = null;
      }
      setcallingstate("");
      setlocalStream(null);
      setremoteStream(null);
    };

    socketRef.current.on("declinec", handledecline);
    return () => socketRef.current.off("declinec", handledecline);
  }, [ready, localStream]);

  useEffect(() => {
    if (!ready || !socketRef.current) return;

    const handleEndCmd = () => {
      console.log("END PLS");
      stopStream(localStream);
      if (callref.current) {
        callref.current.close();
        callref.current = null;
      }
      setcallingstate("");
      setlocalStream(null);
      setremoteStream(null);
    };

    socketRef.current.on("endcmd", handleEndCmd);
    return () => socketRef.current.off("endcmd", handleEndCmd);
  }, [ready, localStream]);

  useEffect(() => {
    if (callingstate !== "call" || !remoteStream || !localStream) return;

    otherVideoref.current.srcObject = new MediaStream(
      remoteStream.getVideoTracks(),
    );
    console.log("play");
    otherVideoref.current.play();

    otheraudioref.current.srcObject = new MediaStream(
      remoteStream.getAudioTracks(),
    );
    otheraudioref.current.play();

    selfVideoref.current.srcObject = new MediaStream(
      localStream.getVideoTracks(),
    );
    selfVideoref.current.play();

    selfaudioref.current.srcObject = new MediaStream(
      localStream.getAudioTracks(),
    );
    selfaudioref.current.play();
  }, [callingstate, remoteStream, localStream]);

  return (
    <>
      <div className="bg-gray-800 text-cyan-100 flex justify-between p-4">
        <div>FriendChat</div>
        <div className="flex gap-16">
          <button
            className="text-red-600"
            onClick={() => {
              console.log("DISCONNETINGING");
              socketRef.current.emit("disconnectdirectchar", {
                userid: userdetail.id,
                directchatid: directchatid.id,
              });
              dispatch(setdirectchatid({}));
              socketRef.current.disconnect();
              navigate("/dashboard");
            }}
          >
            Go Back To Dashboard
          </button>
          {cancall && (
            <button
              onClick={() => {
                handlestartcall();
              }}
            >
              Call
            </button>
          )}
        </div>
      </div>
      <div className="bg-gray-900 text-cyan-50 text-center p-3 mt-8">
        {callingstate == "call" && (
          <>
            <div className="">
              <div>
                <div className=" flex">
                  <div>
                    <h1>Remote User</h1>
                    <video
                      className=""
                      ref={otherVideoref}
                      autoPlay={true}
                      muted={true}
                      width={300}
                      height={300}
                    />
                    <audio ref={otheraudioref} autoPlay hidden></audio>
                  </div>
                  <div>
                    <h1>Self</h1>
                    <video
                      className=""
                      ref={selfVideoref}
                      autoPlay={true}
                      muted={true}
                      width={300}
                      height={300}
                    />
                    <audio ref={selfaudioref} autoPlay hidden></audio>
                  </div>
                </div>
                <div className="flex justify-evenly">
                  <button
                    onClick={() => {
                      handleendcall();
                    }}
                  >
                    End Call
                  </button>
                  <button
                    onClick={async () => {
                      handletoggleAudio();
                    }}
                  >
                    Audio
                  </button>
                  <button
                    onClick={() => {
                      handletogglevid();
                    }}
                  >
                    Video
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
        {callingstate == "gettingcall" && (
          <>
            <div className="bg-gray-700 flex items-center justify-evenly m-auto rounded-xl p-2">
              {}
              <button
                onClick={async () => {
                  handleacceptcall();
                }}
              >
                Accept
              </button>
              <button
                onClick={() => {
                  handledeclinecall();
                }}
              >
                Decline
              </button>
            </div>
          </>
        )}
        {callingstate == "calling" && (
          <>
            <div className="bg-gray-700 flex items-center justify-evenly m-auto rounded-xl p-2">
              CALLING FRIEND
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Call;
