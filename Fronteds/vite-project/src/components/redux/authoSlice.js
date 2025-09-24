import { createSlice } from "@reduxjs/toolkit";

const authoSlice=createSlice({
    name:"auth",

    initialState:{
        user:null,
        SuggestUser:[],
        userProfile:null,
        FollowAndUnfollow:[null]
    },

    reducers:{
        setAutho:(state,action)=>{
            state.user=action.payload;
        },
        setSuggestUser:(state,action)=>{
            state.SuggestUser=action.payload;
        },
        setUserProfile:(state,action)=>{
            state.userProfile=action.payload;
        },
        setFollowAndUnfollow:(state,action)=>{
            const targetId=action.payload;
            const isFollowing=state.user.following.includes(targetId);

            if(isFollowing){
                state.user.following=state.user.following.filter(id => id !== targetId);
            }else{
                state.user.following.push(targetId);
            }
        }
    }
});

export const {setAutho,setSuggestUser,setUserProfile,setFollowAndUnfollow}=authoSlice.actions;
export default authoSlice.reducer;