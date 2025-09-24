import { setMessages } from "@/components/redux/Chat";
import axios from "axios";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

export const useGetAllMessages = () => {
  const dispatch = useDispatch();
  const { selectUser } = useSelector((store) => store.Chat);

  useEffect(() => {
    const fetchAllMessages = async () => {
      if (!selectUser?._id) return;
      
      try {
        const res = await axios.get(
          `http://localhost:8080/autho/chat/getMessage/${selectUser._id}`,
          { withCredentials: true }
        );
        if (res.data.success) {
          dispatch(setMessages(res.data.messages));
        }
      } catch (error) {
        console.log("getAllMessages Hook Error", error);
        toast.error(error.response?.data?.message || "Failed to fetch messages");
      }
    };
    
    fetchAllMessages();
  }, [selectUser?._id, dispatch]);
};