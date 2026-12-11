import { createSlice } from "@reduxjs/toolkit";

const RECENT_CHATS_STORAGE_KEY = "insta_clone_recent_chat_user_ids_v1";

const normalizeId = (val) => {
  if (!val) return "";
  if (typeof val === "object" && val._id) return String(val._id);
  return String(val);
};

const loadPersistedRecentChatIds = () => {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENT_CHATS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeId).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const savePersistedRecentChatIds = (ids) => {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    const normalized = (Array.isArray(ids) ? ids : [])
      .map(normalizeId)
      .filter(Boolean);
    window.localStorage.setItem(
      RECENT_CHATS_STORAGE_KEY,
      JSON.stringify(normalized),
    );
  } catch {
    // Ignore storage quota or private mode errors
  }
};

const addToRecentFront = (list, userId) => {
  const id = normalizeId(userId);
  if (!id) return Array.isArray(list) ? list : [];
  const filtered = (Array.isArray(list) ? list : []).filter(
    (item) => normalizeId(item) !== id,
  );
  return [id, ...filtered];
};

const removeFromRecent = (list, userId) => {
  const id = normalizeId(userId);
  return (Array.isArray(list) ? list : []).filter(
    (item) => normalizeId(item) !== id,
  );
};

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    onlineUsers: [],
    messages: [],
    messagesByUser: {},
    recentChatUserIds: loadPersistedRecentChatIds(),
  },
  reducers: {
    setOnlineUsers: (state, action) => {
      state.onlineUsers = Array.isArray(action.payload) ? action.payload : [];
    },
    setMessages: (state, action) => {
      state.messagesByUser ??= {};
      state.recentChatUserIds ??= [];

      if (
        action.payload &&
        typeof action.payload === "object" &&
        "userId" in action.payload
      ) {
        const { userId, messages } = action.payload;
        const userIdStr = normalizeId(userId);
        if (!userIdStr) return;

        const normalized = Array.isArray(messages) ? messages : [];
        state.messagesByUser[userIdStr] = normalized;
        state.messages = normalized;

        if (normalized.length > 0) {
          state.recentChatUserIds = addToRecentFront(
            state.recentChatUserIds,
            userIdStr,
          );
          savePersistedRecentChatIds(state.recentChatUserIds);
        }
      } else {
        state.messages = Array.isArray(action.payload) ? action.payload : [];
      }
    },
    addIncomingMessage: (state, action) => {
      const msg = action.payload;
      if (!msg) return;

      const senderId = normalizeId(msg?.senderId);
      if (!senderId) return;

      state.messagesByUser ??= {};
      state.recentChatUserIds ??= [];

      const current = Array.isArray(state.messagesByUser[senderId])
        ? state.messagesByUser[senderId]
        : [];

      const exists =
        msg?._id && current.some((item) => item?._id && item._id === msg._id);

      if (!exists) {
        state.messagesByUser[senderId] = [...current, msg];
      }
      state.recentChatUserIds = addToRecentFront(
        state.recentChatUserIds,
        senderId,
      );
      savePersistedRecentChatIds(state.recentChatUserIds);
    },
    clearChat: (state, action) => {
      const targetId = normalizeId(action.payload);
      if (!targetId) return;

      state.messagesByUser ??= {};
      delete state.messagesByUser[targetId];
      state.messages = [];

      state.recentChatUserIds = removeFromRecent(
        state.recentChatUserIds,
        targetId,
      );
      savePersistedRecentChatIds(state.recentChatUserIds);
    },
  },
});

export const { setOnlineUsers, setMessages, addIncomingMessage, clearChat } =
  chatSlice.actions;

export default chatSlice.reducer;
