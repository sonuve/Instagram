import { createSlice } from "@reduxjs/toolkit";

const messageNotif = createSlice({
  name: "MessageNotif",

  initialState: {
    messageNotif: [],
  },

  reducers: {
    setMessagesNotif: (state, action) => {
      if (action.payload.type === "Message") {
        state.messageNotif.push(action.payload);
      }
    },
    clearNotificationss: (state) => {
      state.messageNotif = [];
    },
    clearNotificationsForUser: (state, action) => {
      state.messageNotif = state.messageNotif.filter(
        (notif) => notif.userId !== action.payload
      );
    },
  },
});
export const { setMessagesNotif, clearNotificationss , clearNotificationsForUser} = messageNotif.actions;
export default messageNotif.reducer;
