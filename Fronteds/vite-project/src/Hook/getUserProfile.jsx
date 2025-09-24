import { setUserProfile } from "@/components/redux/authoSlice";
import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

export const useUserProfile = (userId) => {
    const dispatch = useDispatch();
  
    useEffect(() => {
      const fetchUserProfile = async () => {
        try {
          const res = await axios.get(
            `http://localhost:8080/autho/user/${userId}/profile`,
            { withCredentials: true }
          );
  
          if (res.data.success) {
            dispatch(setUserProfile(res.data.user));
        
          }
        } catch (error) {
          console.error("getUserProfile Hook Error:", error);
          toast.error(error.response?.data?.message || "Failed to fetch profile");
        }
      };
  
      if (userId) {
        fetchUserProfile();
      }
    }, [userId, dispatch]);
  };