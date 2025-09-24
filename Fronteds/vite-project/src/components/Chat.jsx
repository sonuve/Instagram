import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { setMessages, setSelectUser } from "./redux/Chat";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { MessageCircleCode } from "lucide-react";
import Messages from "./Messages";
import { toast } from "sonner";
import axios from "axios";
import { clearNotificationsForUser } from "./redux/messageNotifRTS";
import CallButton from "./CallButton";
import LeftSide from "./LeftSide";
import { useNavigate } from "react-router-dom";

function Chat() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const dispatch = useDispatch();

  const { onlineUser } = useSelector((store) => store.Socket);
  const { user, SuggestUser } = useSelector((store) => store.auth);
  const { selectUser, messages } = useSelector((store) => store.Chat);
  const { messageNotif } = useSelector((store) => store.MessageNotif);

  // ✅ Send message (normal or call message)
  const sendMessageHandler = async (receiverId, customMessage = null) => {
    const messageToSend = customMessage || text;

    try {
      if (!messageToSend.trim()) {
        toast.error("Message cannot be empty");
        return false;
      }

      if (!selectUser || !selectUser._id) {
        toast.error("No user selected");
        return false;
      }

      const res = await axios.post(
        `http://localhost:8080/autho/chat/sendMessage/${receiverId}`,
        { text: messageToSend },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(setMessages([...messages, res.data.newMessage]));
        if (!customMessage) setText(""); // Only clear if it's a normal message
        return true;
      } else {
        toast.error("Failed to send message.");
        return false;
      }
    } catch (error) {
      console.error("SendMessageHandler Error", error);
      toast.error(error?.response?.data?.message || "Something went wrong.");
      return false;
    }
  };

  // ✅ Handle video call
  const handleVideocall = async () => {
    if (!selectUser || !selectUser._id) {
      toast.error("Please select a user to start a video call.");
      return;
    }

    // Generate a unique call ID
    const callId = `${user._id}_${selectUser._id}_${Date.now()}`;
    const callUrl = `${window.location.origin}/call/${callId}`;
    const callMessage = `📹 I've started a video call. Click to join: ${callUrl}`;

    // Send the call message and wait for it to complete
    const messageSent = await sendMessageHandler(selectUser._id, callMessage);
    
    // Only navigate if the message was sent successfully
    if (messageSent) {
      navigate(`/call/${callId}`);
    }
  };

  useEffect(() => {
    return () => {
      dispatch(setSelectUser(null));
    };
  }, [dispatch]);

  return (
    <div className="flex h-screen px-17">
      {/* Sidebar */}
      <div className="w-[16%] border-r">
        <LeftSide />
      </div>

      {/* User List */}
      <section className="w-[30%] p-4 overflow-y-auto">
        <h1 className="font-bold text-xl mb-4">{user?.username}</h1>
        <hr className="mb-4 border-gray-300" />

        {SuggestUser?.length > 0 ? (
          SuggestUser.map((user) => {
            const isOnline = onlineUser.includes(user._id);
            return (
              <div
                key={user._id}
                onClick={() => {
                  dispatch(setSelectUser(user));
                  dispatch(clearNotificationsForUser(user._id));
                }}
                className="flex items-center gap-4 p-3 rounded hover:bg-gray-100 cursor-pointer"
              >
                <Avatar>
                  <AvatarImage src={user?.profilePicture} alt="avatar" />
                  <AvatarFallback>
                    {user?.username?.[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <div className="text-md font-semibold">{user?.username}</div>
                  <div
                    className={`text-sm ${
                      isOnline ? "text-green-600" : "text-red-700"
                    }`}
                  >
                    {isOnline ? "Online" : "Offline"}
                  </div>
                </div>
                <div className="flex items-center ml-auto">
                  {messageNotif.some((notif) => notif.userId === user._id) && (
                    <span className="h-3 w-3 bg-blue-600 rounded-full"></span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-gray-500">No suggested users.</div>
        )}
      </section>

      {/* Chat Area */}
      {selectUser ? (
        <section className="flex-1 border-l border-gray-300 flex flex-col h-full">
          {/* Chat Header */}
          <div className="flex gap-2 items-center px-4 py-3 border-b border-gray-300 sticky top-0 bg-white z-10">
            <Avatar>
              <AvatarImage src={selectUser?.profilePicture} alt="logo" />
              <AvatarFallback>
                {selectUser?.username?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-gray-600 font-bold text-xl">
                {selectUser?.username}
              </span>
            </div>

            <div className="ml-auto">
              <CallButton handleVideocall={handleVideocall} />
            </div>
          </div>

          {/* Messages */}
          <Messages />

          {/* Message Input */}
          <div className="relative flex items-center p-4 border-t border-gray-300">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your message..."
              className="focus-visible:ring-transparent flex-1 mr-2"
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  sendMessageHandler(selectUser._id);
                }
              }}
            />
            <Button onClick={() => sendMessageHandler(selectUser._id)}>
              Send
            </Button>
          </div>
        </section>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 border-l border-gray-300">
          <MessageCircleCode className="h-20 w-20 text-gray-400" />
          <h1 className="text-lg text-gray-500">Your Message...</h1>
        </div>
      )}
    </div>
  );
}

export default Chat;