import { createSlice } from "@reduxjs/toolkit";

const Notification = createSlice({
    name: 'notification',
    initialState: {
      likeNotification: [],
    },
    reducers: {
      setNotification: (state, action) => {
        const notificationWithTime = {
          ...action.payload,
          createdAt: new Date().toISOString(), // Adds full timestamp
        };
        

        if (action.payload.type === 'like') {
          state.likeNotification.push(notificationWithTime);
        } else if (action.payload.type === 'dislike') {
          state.likeNotification = state.likeNotification.filter(
            (item) => item.userId !== action.payload.userId
          );
        }
      },
      clearNotifications: (state) => {
        state.likeNotification = [];
      },
    },
  });
  
  export const { setNotification,clearNotifications } = Notification.actions;
  export default Notification.reducer;
  