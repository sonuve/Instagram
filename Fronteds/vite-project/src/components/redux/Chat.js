import { createSlice } from "@reduxjs/toolkit";

const Chat=createSlice({
    name:'Chat',

    initialState:{
        selectUser:null,
        messages:[]
    },
    reducers:{
        setSelectUser:(state,action)=>{
            state.selectUser=action.payload;
        },
        setMessages:(state,action)=>{
            state.messages=action.payload;
        }
    }
})
export const{setSelectUser,setMessages}=Chat.actions;
export default Chat.reducer;