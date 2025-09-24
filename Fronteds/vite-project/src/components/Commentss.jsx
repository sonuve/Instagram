import React from "react";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "./ui/avatar"; // ✅ Your custom UI component

function Commentss({ comment }) {
  return (
      <div>

<div className="flex items-start gap-3 mb-3">
      {/* Avatar */}
      <Avatar className="w-8 h-8">
        <AvatarImage
          src={comment.author?.profilePicture || ""}
          alt={comment.author?.username || "User"}
        />
        <AvatarFallback>
          {comment.author?.username?.[0]?.toUpperCase() || "U"}
        </AvatarFallback>
      </Avatar>

      {/* Comment Text */}
      <div className="bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md max-w-sm w-full">
        <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
          {comment.author?.username}
        </span>
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">
          {comment.text}
        </p>
      </div>
    </div>
      </div>
  
  );
}

export default Commentss;
