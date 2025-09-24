import { createSlice } from "@reduxjs/toolkit";

const SocketSlice=createSlice({
    name:'Socket',

    initialState:{
        socket:null,
        onlineUser:[]
    },
    reducers:{
        setSocket:(state,action)=>{
            state.socket=action.payload;
        },
        setOnlineUser:(state,action)=>{
            state.onlineUser=action.payload;
        }
    }
})
export const{setSocket,setOnlineUser}=SocketSlice.actions;
export default SocketSlice.reducer;