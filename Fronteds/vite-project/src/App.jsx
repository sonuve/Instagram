import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { io } from "socket.io-client";

import Signup from "./components/Signup";
import Logins from "./components/Logins";
import Home from "./components/Home";
import Profile from "./components/Profile";
import EditProfile from "./components/EditProfile";
import Chat from "./components/Chat";

import { useDispatch, useSelector } from "react-redux";
import { setOnlineUser, setSocket } from "./components/redux/socketSlice";
import { setNotification } from "./components/redux/notificationRTM";
import PeoctedRoute from "./components/PeoctedRoute";
import { setMessagesNotif } from "./components/redux/messageNotifRTS";
import CallPage from "./components/CallPage";
import Notifaction from "./components/Notifaction";
import Search from "./components/Search";
import Reels from "./components/Reels";

function App() {
  const { user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    let socketio;
    if (user){
      socketio = io("http://localhost:8080", {
        query: { userId: user._id },
        transports: ["websocket"],
      });
    
      dispatch(setSocket(socketio));
    
      socketio.on("getOnlineUser", (onlineUsers) => {
        dispatch(setOnlineUser(onlineUsers));
      });

      socketio.on("notification", (notification) => {
        console.log("Received real-time notification:", notification); //real time notification Like 
        dispatch(setNotification(notification));
      });

      socketio.on("sendMessagesNoti", (data) => {  //real time  notification in Messages
        dispatch(setMessagesNotif(data));
     
      });

      socketio.on("sendFollowNotifa",(data)=>{
        
      })
      
    
      // ✅ Proper disconnect on cleanup
      return () => {
        if (socketio?.connected) {
          socketio.disconnect();
        }
        dispatch(setSocket(null));
      };
    }else{
      // socketio.disconnect();
      // dispatch(setSocket(null));
    }
  
  
  }, [user, dispatch]);
  
  return (
    <Routes>
      <Route path="/" element={ <PeoctedRoute> <Home /> </PeoctedRoute> } />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Logins />} />
      <Route path="/profile/:id" element={<PeoctedRoute>  <Profile /> </PeoctedRoute>} />
      <Route path="/Edit/profile" element={<PeoctedRoute>  <EditProfile /> </PeoctedRoute>} />
      <Route path="/Chat" element={<PeoctedRoute>  <Chat /> </PeoctedRoute>} />
      <Route path="/call/:id" element={<PeoctedRoute><CallPage/> </PeoctedRoute>}/>
      <Route path="/Notification/:id" element={<PeoctedRoute> <Notifaction/> </PeoctedRoute> }/>
      <Route path="/search" element={ <PeoctedRoute> <Search/> </PeoctedRoute> } />
      <Route path="/reels" element={ <PeoctedRoute> <Reels/> </PeoctedRoute> } />


    </Routes>
  );
}

export default App;
