// useEffect(() => {
//   console.log(selfVideo);
//   if (selfVideoref.current && selfVideo) {
//     console.log("CONFIRMING SELF MEDIA");
//     selfVideoref.current.srcObject = selfVideo;
//   }
// }, [selfVideo]);
// useEffect(() => {
//   console.log(otherVideo);
//   if (otherVideoref.current && otherVideo) {
//     console.log("CONFIRMING REMOTE MEDIA");
//     otherVideoref.current.srcObject = otherVideo;
//   }
//   console.log(otherVideoref);
// }, [otherVideo]);
// useEffect(() => {
//   if (otherVideoref.current && otheraudio) {
//     otheraudioref.current.srcObject = otheraudio;
//   }
// }, [otheraudio]);
// useEffect(() => {
//   if (selfaudioref.current && selfaudio) {
//     selfaudioref.current.srcObject = selfaudio;
//   }
// }, [selfaudio]);

// socketRef.current.on("Decline", () => {
//   if (callref) {
//     callref.current.close();
//   }
//   console.log("call was declined");
//   setcallingstate("");
// });

// socketRef.current.on("EndCall", async () => {
//   console.log("EndCall received");
//   const stopStream = (stream) => {
//     if (!stream) return;
//     stream.getTracks().forEach((track) => {
//       console.log("Stopping track:", track.kind);
//       track.stop();
//     });
//   };
//   stopStream(selfVideo);
//   stopStream(selfaudio);
//   stopStream(otherVideo);
//   stopStream(otheraudio);
//   if (callref.current) {
//     callref.current.peerConnection.getSenders().forEach((sender) => {
//       if (sender.track) {
//         console.log("Stopping sender track:", sender.track.kind);
//         sender.track.stop();
//         sender.replaceTrack(null);
//       }
//     });

//     callref.current.close();
//     callref.current = null;
//   }
//   setselfVideo(null);
//   setselfvidon(false);
//   setselfaudio(null);
//   setselfaudioon(false);
//   setotherVideo(null);
//   setotheraudio(null);
//   setcallingstate("");
// });

// socketRef.current.on("cancall", async (message) => {
//   console.log("CALLING THE REMOTE USERS");
//   console.log(message);
//   if (message.data) {
//     ids.current = message.ids;
//     setcallingstate("calling");
//     console.log("getting medias");
//   const videoTrack = createEmptyVideoTrack({
//     width: 640,
//     height: 480,
//   });
//   const audioTrack = createEmptyAudioTrack();
//   const mediaStream = new MediaStream([audioTrack, videoTrack]);
//     var rui;
//     console.log(peer.id);
//     console.log(ids.current);
//     for (let i of ids.current) {
//       if (i.userid != userdetail.id) {
//         rui = i.callid;
//       }
//     }
//     console.log(rui);
//     console.log("SENDING IN THE CALL");
//     callref.current = peer.call(rui, mediaStream);

//     console.log(mediaStream);
//     callref.current.on("stream", (remoteStream) => {
//       console.log("GETTING CONNECTED AND SETTING REMOTE MEDIA");
//       setotherVideo(remoteStream);
//       setotheraudio(remoteStream);
//       console.log("ADDING SELF STREAM");
//       setselfVideo(mediaStream);
//       setselfaudio(mediaStream);
//       setcallingstate("call");
//     });
//   }
// });


  //   useEffect(() => {
  //     if (otherVideoref.current.srcObject) {
  //       otherVideoref.current.play();
  //     }
  //     if (otheraudioref.current.srcObject) {
  //       otheraudioref.current.play();
  //     }
  //     if (selfVideoref.current.srcObject) {
  //       selfVideoref.current.play();
  //     }
  //     if (selfaudioref.current.srcObject) {
  //       selfaudioref.current.play();
  //     }
  //   }, [callingstate, selfvidon, selfaudioon, othervidon, otheraudioon]);


        // if(userdetail.id==message){
        //   var tr = localStream.getVideoTracks()[0].enabled
        //   var x = localStream;
        //   x.getVideoTracks()[0].enabled = !tr;
        //   setselfvidon(!tr);
        //   setlocalStream(x)
        // }else{
        //   var tr = remoteStream.getVideoTracks()[0].enabled;
        //   var x = remoteStream;
        //   x.getVideoTracks()[0].enabled = !tr;
        //   setothervidon(!tr);
        //   setremoteStream(x);
        // }