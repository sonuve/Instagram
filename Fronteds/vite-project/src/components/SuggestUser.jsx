import React from "react";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Link } from "react-router-dom";

function SuggestUser() {
  const { SuggestUser } = useSelector((store) => store.auth);

  // If there are no suggestions, don't render
  if (!SuggestUser || SuggestUser.length === 0) return null;

  return (
    <div className="my-4 hidden md:block">
      {" "}
      {/* Hidden on small screens */}
      <div className="flex justify-between items-center px-4 mb-3">
        <h2 className="text-gray-600 text-sm font-semibold">
          Suggested for you
        </h2>
        <span className="text-blue-500 text-sm font-medium cursor-pointer hover:underline">
          See All
        </span>
      </div>
      <div className="flex flex-col gap-4 px-4">
        {SuggestUser.map((user, index) => (
          <div key={index} className="flex items-center justify-between">
            {/* Avatar + User Info */}
            <div className="flex items-center gap-3">
              <Link to={`/profile/${user._id}`}>
                <Avatar className="w-10 h-10">
                  <AvatarImage
                    src={user?.profilePicture}
                    alt={user?.username}
                  />
                  <AvatarFallback>
                    {user?.username?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex flex-col">
                <h3 className="text-sm font-medium text-gray-900">
                  <Link to={`/profile/${user._id}`}> {user.username} </Link>
                </h3>
                <p className="text-xs text-gray-500 max-w-[180px] truncate">
                  {user.bio || "No bio available."}
                </p>
              </div>
            </div>

            {/* Follow button */}
            <button className="text-xs text-blue-500 font-semibold hover:underline">
              Follow
            </button>
          </div>
        ))}
      </div>
      <div className="my-10 w-85">
        <p className="text-gray-300 text-sm ">
          About .Help. Press. API .Jobs. Privacy. Terms. Locations. Language.
          Meta. Verified
        </p>
      </div>
      <p className="text-gray-300 text-sm ">&copy; 2025 Instagram from Meta</p>

    </div>
  );
}

export default SuggestUser;
