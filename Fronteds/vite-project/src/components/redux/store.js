import { configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // uses localStorage
import { combineReducers } from 'redux';

import authoSlice from './authoSlice.js'
import postSlice from './post.js'
import Chat from './Chat.js';
import socketSlice from './socketSlice.js'
import Notifiaction from './notificationRTM.js'
import MessageNotification from './messageNotifRTS.js'
import FollowAndUnfollow from './FollowAndUnfollowRTM.js'

// 1. Combine reducers
const rootReducer = combineReducers({
  auth: authoSlice,
  post:postSlice,
  Chat:Chat,
  Socket:socketSlice,
  notification:Notifiaction,
  MessageNotif:MessageNotification,
  FandU:FollowAndUnfollow
});

// 2. Configure persistence
const persistConfig = {
  key: 'root',
  storage,
  blacklist: ['Socket'],
};

// 3. Apply persist to reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// 4. Create the store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Needed for redux-persist
    }),
});

// 5. Export persistor
export const persistor = persistStore(store);
