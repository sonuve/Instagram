import { createSlice } from "@reduxjs/toolkit";

const FollowAndUnfollowSlice = createSlice({
  name: 'followUnfollowNotifications',
  initialState: {
    notifications: [],
  },
  reducers: {
    setFollowUnfollowNotification: (state, action) => {
      const { type, fromUserId } = action.payload;

      if (type === 'follow') {
        // Prevent duplicates
        const alreadyExists = state.notifications.some(
          (notif) => notif.fromUserId === fromUserId && notif.type === 'follow'
        );
        if (!alreadyExists) {
          state.notifications.unshift(action.payload);
        }
      } else if (type === 'unfollow') {
        state.notifications = state.notifications.filter(
          (notif) => notif.fromUserId !== fromUserId
        );
      }
    },
    clearFollowUnfollowNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  setFollowUnfollowNotification,
  clearFollowUnfollowNotifications,
} = FollowAndUnfollowSlice.actions;

export default FollowAndUnfollowSlice.reducer;
