import { createSlice } from "@reduxjs/toolkit";

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    onlineUsers: [],
    messages: [],
    messagesByUser: {},
  },
  reducers: {
    setOnlineUsers: (state, action) => {
      state.onlineUsers = Array.isArray(action.payload) ? action.payload : [];
    },
    setMessages: (state, action) => {
      state.messagesByUser ??= {};

      if (
        action.payload &&
        typeof action.payload === "object" &&
        "userId" in action.payload
      ) {
        const { userId, messages } = action.payload;
        if (!userId) return;
        const normalized = Array.isArray(messages) ? messages : [];
        state.messagesByUser[userId] = normalized;
        state.messages = normalized;
      } else {
        state.messages = Array.isArray(action.payload) ? action.payload : [];
      }
    },
    addIncomingMessage: (state, action) => {
      const msg = action.payload;
      if (!msg) return;

      const senderId =
        typeof msg?.senderId === "object" ? msg?.senderId?._id : msg?.senderId;
      if (!senderId) return;

      state.messagesByUser ??= {};
      const current = Array.isArray(state.messagesByUser[senderId])
        ? state.messagesByUser[senderId]
        : [];

      const exists =
        msg?._id && current.some((item) => item?._id && item._id === msg._id);

      if (!exists) {
        state.messagesByUser[senderId] = [...current, msg];
      }
    },
  },
});

export const { setOnlineUsers, setMessages, addIncomingMessage } =
  chatSlice.actions;

export default chatSlice.reducer;
