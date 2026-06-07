import axios from "axios";
import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { setprofile } from "../features/profile";

const UserProfile = ({ profile, setfriends, friends }) => {
  console.log(friends);
  console.log(profile)
  const userdetail = useSelector((state) => state.userdetail.value);
  // const profile = useSelector((state) => state.profile.value);
  const [status, setstatus] = useState({});
  const [details, setdetails] = useState({})
  console.log(status)
  // console.log(status)
  const dispatch = useDispatch();
  async function handlestatus() {
    console.log(profile)
    console.log(profile.id)
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/checkstatus",
        {
          usercheck: userdetail.id,
          profilecheck: profile.id,
        }
      );
      console.log(data);
      setstatus(data.data.state);
      setdetails(data.data.details);
    } catch (error) {
      console.log(error);
    }
  }

  async function addfriend() {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/addfriend",
        {
          sender: userdetail.id,
          reciever: profile.id,
        }
      );
      console.log(data);
      console.log("SETTING STATUS");
      setstatus(data.data.state);
      setdetails(data.data.details);
      // setfriends((prev)=>{
      //   console.log(prev)
      //   console.log([...prev, data.data.details]);
      //   return [...prev, data.data.details];
      // });
    } catch (error) {
      console.log(error);
    }
  }

  async function removefriend() {
    console.log(status)
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/removefriend",
        {
          id: details.id,
        }
      );
      console.log(data);
      setstatus(data.data.state);
      setfriends((prev) => {
        return prev.filter((v) => v.id != details.id);
      });
    } catch (error) {
      console.log(error);
    }
  }
  useEffect(() => {
    handlestatus();
  }, []);
  return (
    <>
      {/* <div className="bg-gray-900 p-4 mt-8"> */}
      <div className="bg-black text-cyan-50 p-4 items-center gap-6 rounded-xl w-[65vw] m-auto">
        <div className="flex items-center gap-6">
          <div>
            <img
              src={profile.profilepicture}
              alt=""
              style={{
                width: "150px",
                height: "150px",
                objectFit: "cover",
                borderRadius: "50%",
              }}
            />
          </div>
          <div className="ml-4">
            <div className="text-6xl">{profile.username}</div>
            <div>@ {profile.email}</div>
          </div>
        </div>
        {status == "Declined" && (
          <>
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded-xl w-[100%]"
              onClick={() => addfriend()}
            >
              Add Friend
            </button>
          </>
        )}
        {status == "Accepted" && (
          <>
            <>
              <button
                className="bg-red-600 text-white px-4 py-2 rounded-xl  w-[100%]"
                onClick={() => removefriend()}
              >
                Remove Friend
              </button>
            </>
          </>
        )}
        {status == "Pending" && (
          <>
            <>
              <button
                className="bg-gray-600 text-white px-4 py-2 rounded-xl  w-[100%]"
              >
                Pending
              </button>
            </>
          </>
        )}
      </div>
      {/* </div> */}
    </>
  );
};

export default UserProfile;
