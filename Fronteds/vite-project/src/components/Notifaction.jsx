import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import LeftSide from "./LeftSide";

function Notification() {
  const { likeNotification } = useSelector((store) => store.notification);

  if (!likeNotification || likeNotification.length === 0) {
    return (
      <div className="max-w-md mx-auto h-full p-4 ">
        <p>No notifications yet.</p>
      </div>
    );
  }
    // Format timestamp to something like: "Sep 16, 2025, 2:30 PM"
    const formatTime = (isoString) => {
      const date = new Date(isoString);
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }); // Example: "2:45 PM"
    };

  return (
    <>
      <LeftSide/>
    <div className="max-w-md mx-auto p-4  border-amber-50  h-full overflow-y-scroll mt-2 rounded-2xl">
      <h2 className="text-xl font-semibold mb-4">Notifications</h2>
      {likeNotification.map((notification) => (
        <div
          key={notification.userId}
          className="flex items-center gap-4 mb-3 border-b pb-3"
        >
          <Link to={`/profile/${notification.userId}`}>
            <Avatar>
              <AvatarImage
                src={notification.userDetail?.profilePicture}
                alt="avatar"
                className="h-10 w-10 rounded-full"
              />
              <AvatarFallback>
                {notification.userDetail?.username?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
          </Link>
          <p className="text-sm">
            <span className="font-bold">
              {notification.userDetail?.username}
            </span>{" "}
            liked your post
          </p>
          <p className="text-xs text-gray-500">
              {formatTime(notification.createdAt)}
            </p>
        </div>
      ))}
    </div>
    </>
  );
}

export default Notification;
