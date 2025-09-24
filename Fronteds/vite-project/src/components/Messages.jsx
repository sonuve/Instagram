import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";
import { useGetRTMMessages } from "@/Hook/getRTM";
import { useGetAllMessages } from "@/Hook/getMessages";

function Messages() {
  const { selectUser, messages } = useSelector((store) => store.Chat);
  const { user } = useSelector((store) => store.auth);

  useGetAllMessages();
  useGetRTMMessages();

  // Ensure messages is always an array
  const messageArray = Array.isArray(messages) ? messages : [];

  // Filter messages for the selected user only
  const conversationMessages = messageArray.filter(
    (msg) =>
      (msg.senderId === user._id && msg.receiverId === selectUser?._id) ||
      (msg.senderId === selectUser?._id && msg.receiverId === user._id)
  );

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    const messageContainer = document.querySelector(".messages-container");
    if (messageContainer) {
      messageContainer.scrollTop = messageContainer.scrollHeight;
    }
  }, [conversationMessages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 messages-container">
      {selectUser ? (
        <>
          <div className="flex items-center justify-center mb-4">
            <div className="flex flex-col items-center justify-center">
              <Avatar className="h-20 w-20">
                <AvatarImage src={selectUser?.profilePicture} alt="logo" />
                <AvatarFallback>
                  {selectUser?.username?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="text-xl font-bold mt-2">
                {selectUser?.username}
              </span>
              <Button
                variant="secondary"
                className="bg-[#0096f5] hover:bg-[#0096f2] text-white cursor-pointer mt-2"
              >
                <Link to={`/profile/${selectUser?._id}`}>View profile</Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2 my-5 ">
            {conversationMessages.length === 0 ? (
              <div className="text-center text-gray-500">
                No messages yet. Start a conversation!
              </div>
            ) : (
              conversationMessages.map((message) => {
                const isSender = message.senderId === user._id;

                return (
                  <div
                    key={message._id || message.id || Math.random()}
                    className={`flex ${
                      isSender ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-md p-3 rounded-lg break-words ${
                        isSender
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-black"
                      }`}
                    >
                      <p className="text-sm">{message.text}</p>
                      <span className="text-xs opacity-70 block mt-1 text-right">
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-full">
          <div className="text-center text-gray-500">
            Select a user to start chatting
          </div>
        </div>
      )}
    </div>
  );
}

export default Messages;
