import { StreamChat } from "stream-chat";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
    console.error("Stream API key or secret is missing.");
    process.exit(1); // Stop execution if credentials are missing
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

export const upsertStreamUser = async (userData) => {
    try {
        await streamClient.upsertUsers([userData]);
        console.log("User upserted successfully");
    } catch (error) {
        console.error("Error in upsertStreamUser:", error);
    }
};

export const generateStreamToken=(userId)=>{
    try {
        //ensure userId is a sting
        const userIdStr=userId.toString();
        return streamClient.createToken(userIdStr);
    } catch (error) {
        console.log("error  generate stream token",error);
    }
}
