import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import SuggestUser from "./SuggestUser";

function RightSide() {
  const { user } = useSelector((store) => store.auth);

  if (!user) return null;

  return (
    // 🔒 Hidden on small screens, visible on md (≥768px) and up
    <div className="hidden md:block md:w-[30%] lg:w-[28%] xl:w-[25%] pr-6 my-10 ">
      {/* Avatar + User Info */}
      <div className="flex items-center gap-3 p-4 ">
        {/* Avatar */}
        <Link to={`/profile/${user._id}`}>
          <Avatar className="w-12 h-12">
            <AvatarImage
              src={user?.profilePicture || ""}
              alt={user?.username || "User"}
            />
            <AvatarFallback>
              {user?.username?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </Link>

        {/* User Info */}
        <div className="flex flex-col">
          <h1 className="text-sm font-semibold text-gray-900 leading-tight">
            <Link to={`/profile/${user._id}`}>
              {user?.username || "Username"}
            </Link>
          </h1>
          <span className="text-xs text-gray-500 leading-tight">
            {user?.bio || "No bio provided."}
          </span>
        </div>
      </div>

      {/* SuggestUser Section */}
      <SuggestUser />
    </div>
  );
}

export default RightSide;
