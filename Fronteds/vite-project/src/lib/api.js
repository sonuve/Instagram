import axios from "axios";
import { toast } from "sonner";

export const getStreamToken = async () => {
    try {
        const res = await axios.get("http://localhost:8080/autho/chat/token", {
            withCredentials: true
        });

        if (res.data && res.data.success) {
            return res.data;
        } else {
            toast.error("Failed to get stream token.");
            return null;
        }
    } catch (error) {
        console.error("Error fetching stream token:", error);
        const message = error?.response?.data?.message || "Something went wrong while fetching the stream token.";
        toast.error(message);
        return null;
    }
};
