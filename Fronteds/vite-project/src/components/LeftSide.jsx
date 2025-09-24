import React, { useEffect, useState } from "react";
import { FiHome } from "react-icons/fi";
import { LuSearch } from "react-icons/lu";
import { FaRegCompass } from "react-icons/fa";
import { AiOutlineMessage } from "react-icons/ai";
import { BiMoviePlay } from "react-icons/bi";
import { CiHeart } from "react-icons/ci";
import { MdOutlineAddBox } from "react-icons/md";
import { IoMenuOutline } from "react-icons/io5";
import { FaThreads } from "react-icons/fa6";
import { IoIosLogOut } from "react-icons/io";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { toast } from "sonner";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setAutho } from "./redux/authoSlice";
import CreatePost from "./CreatePost";

import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { clearNotifications, setNotification } from "./redux/notificationRTM";
import { clearNotificationss } from "./redux/messageNotifRTS";

function LeftSide() {
  const [opens, setOpens] = useState(false);
  const navigate = useNavigate();
  const { user } = useSelector((store) => store.auth);
  const { likeNotification } = useSelector((store) => store.notification);
  const { messageNotif } = useSelector((store) => store.MessageNotif);
  const { F_AND_UNotifac } = useSelector((store) => store.FandU);
  const dispatch = useDispatch();

  const logoutHandler = async () => {
    try {
      const res = await axios.get("http://localhost:8080/autho/user/logout", {
        withCredentials: true,
      });

      if (res.data.success) {
        dispatch(setAutho(null));
        dispatch(clearNotifications(null));
        dispatch(clearNotificationss(null));
        navigate("/login");
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log("Error in logoutHandler", error);
      toast.error(error.response.data.message);
    }
  };

  const textClick = (text) => {
    if (text === "LogOut") {
      logoutHandler();
    } else if (text === "Create") {
      setOpens(true);
    } else if (text === "Home") {
      navigate("/");
    } else if (text === "Search") {
      navigate("/search");
    } else if (text === "Reels") {
      navigate("/reels");
    } else if (text === "Profile") {
      navigate(`/profile/${user._id}`);
    } else if (text == "Messages") {
      navigate("/Chat");
    }else if(text == "Notification"){
      navigate(`/Notification/${user._id}`);
    }else if(text == "Reels"){
      navigate("/Reels");
    }
  };

  const iconSize = 25;

  const SideBar = [
    { id: 1, name: "Home", icon: <FiHome size={iconSize} /> },
    { id: 2, name: "Search", icon: <LuSearch size={iconSize} /> },
    { id: 3, name: "Explore", icon: <FaRegCompass size={iconSize} /> },
    { id: 4, name: "Reels", icon: <BiMoviePlay size={iconSize} /> },
    { id: 5, name: "Messages", icon: <AiOutlineMessage size={iconSize} /> },
    { id: 6, name: "Notification", icon: <CiHeart size={iconSize} /> },
    { id: 7, name: "Create", icon: <MdOutlineAddBox size={iconSize} /> },
    {
      id: 8,
      name: "Profile",
      icon: (
        <Avatar>
          <AvatarImage
            src={user?.profilePicture}
            className="w-8 h-8 rounded-full"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
      ),
    },
    { id: 9, name: "Threads", icon: <FaThreads size={iconSize} /> },
    { id: 10, name: "More", icon: <IoMenuOutline size={iconSize} /> },
    { id: 11, name: "LogOut", icon: <IoIosLogOut size={iconSize} /> },
  ];

  const bottomNavItems = [
    { name: "Home", icon: <FiHome size={24} /> },
    { name: "Search", icon: <LuSearch size={24} /> },
    { name: "Create", icon: <MdOutlineAddBox size={24} /> },
    { name: "Reels", icon: <BiMoviePlay size={24} /> },

    {
      name: "Profile",
      icon: (
        <Avatar>
          <AvatarImage
            src={user?.profilePicture}
            className="w-6 h-6 rounded-full"
          />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      ),
    },
  ];

  return (
    <>
      {/* Left Sidebar for desktop */}
      <div className=" hidden md:flex fixed left-0 top-0 h-screen border-r border-gray-300 px-4 py-6 w-[20%] flex-col z-10 bg-white">
        <h1 className="text-2xl font-bold mb-6 px-2 Text">Instagram</h1>
        <div className="flex flex-col gap-1">
          {SideBar.map((item) => (
            <div
              onClick={() => textClick(item.name)}
              key={item.id}
              className="flex items-center gap-4 text-gray-800 hover:bg-gray-100 p-3 rounded-lg cursor-pointer transition"
            >
              <span>{item.icon}</span>
              <span className="text-base font-medium hidden md:block">
                {item.name}
                {item.name === "Notification" &&
                  likeNotification.length > 0 && (
                   
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          size="icon"
                          className="rounded-full h-5 w-5 fixed bottom-[55] left-10 bg-red-500 "
                        >
                          {likeNotification.length}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent>
                        {likeNotification && likeNotification.length === 0 ? (
                          <h1>Not Like Post</h1>
                        ) : (
                          likeNotification.map((notication) => (
                            <div
                              key={notication.userId}
                              className="flex gap-1 items-center mt-2 "
                            >
                              <Link to={`/profile/${notication.userId}`}>
                                <Avatar>
                                  <AvatarImage
                                    src={notication.userDetail?.profilePicture}
                                    alt="logo"
                                    className="h-10 w-10 rounded-full"
                                  />
                                </Avatar>
                              </Link>
                              <p className="text-sm">
                                <span className="font-bold p-1">
                                  {notication.userDetail?.username}
                                </span>{" "}
                                Liked your post
                              </p>
                            </div>
                          ))
                        )}
                      </PopoverContent>
                    </Popover>
                   
                  )}

                {item.name === "Messages" && messageNotif.length > 0 && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        size="icon"
                        className="rounded-full h-5 w-5 fixed bottom-[55] left-10 bg-red-500 "
                      >
                        {messageNotif.length}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent></PopoverContent>
                  </Popover>
                )}

                {/* {item.name === "Notification" && F_AND_UNotifac.length > 0 && (
                  <Popover.Root>
                    <Popover.Trigger asChild>
                      <Button
                        size="icon"
                        className="rounded-full h-5 w-5 bg-green-500"
                      >
                        {F_AND_UNotifac.length}
                      </Button>
                    </Popover.Trigger>
                    <Popover.Portal>
                      <Popover.Content
                        side="right"
                        align="center"
                        sideOffset={10}
                        className="w-72 p-2 bg-white shadow-md rounded-md z-50"
                      >
                        {F_AND_UNotifac.map((noti, index) => (
                          <div
                            key={index}
                            className="flex gap-2 items-center mb-2"
                          >
                            <Link to={`/profile/${noti.fromUserId}`}>
                              <Avatar>
                                <AvatarImage
                                  src={noti.profilePicture}
                                  className="w-8 h-8 rounded-full"
                                />
                              </Avatar>
                            </Link>
                            <p className="text-sm">
                              <span className="font-semibold">
                                {noti.fromUsername}
                              </span>{" "}
                              {noti.type === "follow"
                                ? "started following you"
                                : "unfollowed you"}
                            </p>
                          </div>
                        ))}
                      </Popover.Content>
                    </Popover.Portal>
                  </Popover.Root>
                )} */}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Nav for mobile */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-gray-300 flex justify-around items-center py-2 md:hidden">
        {bottomNavItems.map((item, index) => (
          <div
            key={index}
            onClick={() => textClick(item.name)}
            className="flex flex-col items-center text-gray-800 hover:text-black cursor-pointer"
          >
            {item.icon}
          </div>
        ))}
      </div>

      {/* Create Post Modal */}
      <CreatePost opens={opens} setOpens={setOpens} />
    </>
  );
}

export default LeftSide;
