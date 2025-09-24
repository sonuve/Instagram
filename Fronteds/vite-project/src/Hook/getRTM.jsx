import { setMessages } from "@/components/redux/Chat";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export const useGetRTMMessages = () => {
  const dispatch = useDispatch();
  const { socket } = useSelector((store) => store.Socket);
  const { messages } = useSelector((store) => store.Chat);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      // Correct way to update messages array
      dispatch(setMessages([...messages, newMessage]));
    };

    socket.on('newMessage', handleNewMessage);

    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket, messages, dispatch]);
};