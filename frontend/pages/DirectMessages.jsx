import axios from "axios";
import React, { useState } from "react";
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setprofile } from "../features/profile";
import { useFetcher, useNavigate } from "react-router";
import { useEffect } from "react";
import UserProfile from "./UserProfile";
import { setdirectchatid } from "../features/directchatid";

const DirectMessages = () => {
  const [tabs, settabs] = useState("MessagePeople");
  const searchref = useRef("");
  const [searchresult, setsearchresult] = useState([]);
  const [friends, setfriends] = useState([]);
  const [requests, setrequests] = useState([]);
  const userdetail = useSelector((state) => state.userdetail.value);
  const [user, setuser] = useState(-1);
  const dispatch = useDispatch();
  const navigate = useNavigate("");

  async function handlesearch() {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/searchuser",
        {
          username: searchref.current.value,
        }
      );
      console.log(data);
      setsearchresult(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function handlefriends() {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/searchfriends",
        {
          id: userdetail.id,
        }
      );
      console.log(data);
      setfriends(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function handlerequrests() {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/getrequests",
        {
          id: userdetail.id,
        }
      );
      console.log(data);
      setrequests(data.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function handleacceptrequests(id) {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/acceptrequests",
        {
          id: id,
        }
      );
      console.log(data);
      setfriends((prev) => {
        console.log(prev);
        console.log([...prev, data.data.add]);
        return [...prev, data.data.add];
      });
      setrequests((prev) => {
        return prev.filter((v) => v.id != id);
      });
    } catch (error) {
      console.log(error);
    }
  }

  async function handledeclinerequests(id) {
    try {
      const data = await axios.post(
        "http://localhost:4444/api/friends/declinerequests",
        {
          id: id,
        }
      );
      console.log(data);
      // setrequests(data.data);
      setrequests((prev) => {
        return prev.filter((v) => v.id != id);
      });
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    handlefriends();
    handlerequrests();
  }, []);

  return (
    <>
      <div className="bg-gray-700 text-cyan-50 text-center p-3 mt-8">
        DirectMessages
      </div>
      <div className="bg-gray-900 text-cyan-50 text-center p-3 mt-8">
        <div>
          <div className="flex justify-evenly">
            <button
              onClick={() => {
                settabs("MessagePeople");
              }}
            >
              Message People
            </button>{" "}
            <button
              onClick={() => {
                settabs("SearchPeople");
              }}
            >
              Search People
            </button>
            <button
              onClick={() => {
                settabs("Requests");
              }}
            >
              Requests
            </button>
          </div>
          {tabs == "MessagePeople" && (
            <ul className="flex flex-col gap-4 mt-4 ">
              {friends
                .map((v) => {
                  console.log(v);
                  return (
                    <li
                      className="bg-black gap-8 flex align-baseline w-[65vw] m-auto rounded-xl items-center p-4 "
                      key={v.id}
                      onClick={() => {
                        dispatch(setdirectchatid(v));
                        navigate("/friendchat");
                      }}
                    >
                      {
                        <img
                          src={
                            v.userid1 == userdetail.id
                              ? v.user2.profilepicture
                              : v.user1.profilepicture
                          }
                          alt={
                            v.userid1 == userdetail.id
                              ? v.user2.username
                              : v.user1.username
                          }
                          style={{
                            width: "60px",
                            height: "60px",
                            objectFit: "cover",
                            borderRadius: "50%",
                            border: "2px solid #ddd",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                          }}
                        />
                      }
                      <p className="text-3xl">
                        {v.userid1 == userdetail.id
                          ? v.user2.username
                          : v.user1.username}
                      </p>
                    </li>
                  );
                })}
            </ul>
          )}
          {tabs == "SearchPeople" && (
            <>
              <div className="mt-4 bg-black p-4 w-[65vw] m-auto rounded-xl flex justify-center text-2xl">
                <div className="flex gap-4 ">
                  <input
                    className="rounded-xl bg-gray-900"
                    type="text"
                    placeholder="Enter Username Of to Search ..."
                    ref={searchref}
                  />
                  <button
                    className="bg-blue-600 rounded-xl"
                    onClick={() => {
                      handlesearch();
                    }}
                  >
                    Search
                  </button>
                </div>
              </div>
              <ul className="flex flex-col gap-4 mt-4 ">
                {searchresult
                  .filter((v) => userdetail.id != v.id)
                  .map((v) => {
                    console.log(v);
                    return (
                      <li key={v.id}>
                        <div className="bg-black gap-8 flex align-baseline w-[65vw] m-auto rounded-xl items-center p-4 ">
                          {
                            <img
                              src={v.profilepicture}
                              alt={v.username}
                              style={{
                                width: "60px",
                                height: "60px",
                                objectFit: "cover",
                                borderRadius: "50%",
                                border: "2px solid #ddd",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                              }}
                            />
                          }
                          <p className="text-3xl">{v.username}</p>
                          <button
                            onClick={() => {
                              setuser(v.id == user ? -1 : v.id);
                              console.log(v);
                            }}
                          >
                            {v.id == user ? "⬆️" : "⬇️"}
                          </button>
                        </div>
                        {user == v.id && (
                          <UserProfile
                            profile={v}
                            setfriends={setfriends}
                            friends={friends}
                          />
                        )}
                      </li>
                    );
                  })}
              </ul>
            </>
          )}
          {tabs == "Requests" && (
            <>
              <div className="bg-gray-900 text-cyan-50 text-center p  -3 mt-8">
                <div>
                  <ul className="flex flex-col gap-4 mt-4 ">
                    {requests
                      .filter((v) => userdetail.id != v.userid1)
                      .map((v) => {
                        console.log(v);
                        return (
                          <li
                            key={v.id}
                            className="bg-black gap-8 flex w-[65vw] m-auto rounded-xl items-center p-4 justify-between"
                          >
                            <div className="flex items-center gap-8">
                              <img
                                src={
                                  v.userid1 != userdetail.id
                                    ? v.user1.profilepicture
                                    : v.user2.profilepicture
                                }
                                alt={
                                  v.userid1 != userdetail.id
                                    ? v.user1.username
                                    : v.user2.username
                                }
                                style={{
                                  width: "60px",
                                  height: "60px",
                                  objectFit: "cover",
                                  borderRadius: "50%",
                                  border: "2px solid #ddd",
                                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                                }}
                              />
                              <p className="text-3xl text-white">
                                {v.userid1 != userdetail.id
                                  ? v.user1.username
                                  : v.user2.username}
                              </p>
                            </div>
                            <div className="flex items-center">
                              <button
                                className="bg-blue-600 text-white px-4 py-2 rounded-xl"
                                onClick={() => {
                                  handleacceptrequests(v.id);
                                  // handlejoin(v.id);
                                }}
                              >
                                Accept
                              </button>
                              <button
                                className="bg-red-600 text-white px-4 py-2 rounded-xl"
                                onClick={() => {
                                  handledeclinerequests(v.id);
                                  // handlejoin(v.id);
                                }}
                              >
                                Decline
                              </button>
                            </div>
                          </li>
                        );
                      })}
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default DirectMessages;
