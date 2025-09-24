import {
    CallControls,
    CallingState,
    SpeakerLayout,
    StreamCall,
    StreamTheme,
    StreamVideo,
    StreamVideoClient,
    useCallStateHooks,
  } from "@stream-io/video-react-sdk";
  import '@stream-io/video-react-sdk/dist/css/styles.css';
  
  import axios from "axios";
  import React, { useEffect, useState } from "react";
  import { useSelector } from "react-redux";
  import { useNavigate, useParams } from "react-router-dom";
  import { toast } from "sonner";
  
  function CallPage() {
    const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;
    const { user } = useSelector((store) => store.auth);
    const { id: callId } = useParams();
    const [client, setClient] = useState(null);
    const [call, setCall] = useState(null);
    const [isConnecting, setIsConnecting] = useState(true);
    const navigate = useNavigate();
  
    const getStreamToken = async () => {
      try {
        const res = await axios.get("http://localhost:8080/autho/chat/token", {
          withCredentials: true,
        });
  
        if (res.data?.success && res.data.token) {
          return res.data.token;
        } else {
          toast.error("Failed to get stream token.");
          return null;
        }
      } catch (error) {
        console.error("Error fetching stream token:", error);
        toast.error(error?.response?.data?.message || "Failed to fetch token.");
        return null;
      }
    };
  
    useEffect(() => {
      const initCall = async () => {
        if (!user || !callId) {
          toast.error("User not authenticated or call ID missing");
          navigate("/chat");
          return;
        }
  
        try {
          const token = await getStreamToken();
          if (!token) {
            navigate("/chat");
            return;
          }
  
          // ✅ Get or create the singleton client
          const videoClient = StreamVideoClient.getOrCreateInstance({
            apiKey: STREAM_API_KEY,
            user: {
              id: user._id,
              name: user.username,
              image: user.profilePicture,
            },
            token,
          });
  
          const callInstance = videoClient.call("default", callId);
  
          // ✅ Just join, and create if it doesn't exist
          await callInstance.join({ create: true });
  
          setClient(videoClient);
          setCall(callInstance);
  
          toast.success("Connected to video call");
        } catch (error) {
          console.error("Error initializing call:", error);
          toast.error("Failed to join the video call. " + error.message);
          navigate("/chat");
        } finally {
          setIsConnecting(false);
        }
      };
  
      initCall();
  
      // Cleanup
      return () => {
        if (call) call.leave().catch(console.error);
        if (client) client.disconnectUser().catch(console.error);
      };
    }, [user, callId]);
  
    const CallContent = () => {
      const { useCallingState } = useCallStateHooks();
      const callingState = useCallingState();
  
      useEffect(() => {
        if (callingState === CallingState.LEFT) {
          toast.info("Call ended");
          navigate("/chat");
        }
      }, [callingState, navigate]);
  
      return (
        <StreamTheme>
          <div className="h-screen w-screen flex flex-col">
            <div className="flex-1">
              <SpeakerLayout />
            </div>
            <div className="p-4 bg-gray-100 flex justify-center">
              <CallControls />
            </div>
          </div>
        </StreamTheme>
      );
    };
  
    if (isConnecting) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-lg">Connecting to the call...</p>
            <p className="text-sm text-gray-500">Please wait</p>
          </div>
        </div>
      );
    }
  
    if (!client || !call) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-lg text-red-600">Could not initialize call</p>
            <p className="text-sm text-gray-500">Please refresh or try again later</p>
            <button
              onClick={() => navigate("/chat")}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
            >
              Return to Chat
            </button>
          </div>
        </div>
      );
    }
  
    return (
      <div className="h-screen w-screen">
        <StreamVideo client={client}>
          <StreamCall call={call}>
            <CallContent />
          </StreamCall>
        </StreamVideo>
      </div>
    );
  }
  
  export default CallPage;
  