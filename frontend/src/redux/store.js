import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authSlice from "./authSlice.js";
import postSlice from "./PostSlice.js";
import chatSlice from "./chatSlice.js";
import socketSlice from "./socketSlice.js";
import rtnSlice from "./rtnSlice.js";

import storage from "redux-persist/lib/storage";
import {
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

const resolvedStorage = storage?.getItem ? storage : storage?.default;

const persistConfig = {
  key: "root",
  version: 1,
  storage: resolvedStorage,
  blacklist: ["chat", "socketio"],
};

const rootReducer = combineReducers({
  auth: authSlice,
  post: postSlice,
  chat: chatSlice,
  socketio: socketSlice,
  realTimeNotification: rtnSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        ignoredPaths: ["socketio.socket"],
      },
    }),
});

export default store;
