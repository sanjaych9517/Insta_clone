import { createSlice } from "@reduxjs/toolkit";

const rtnSlice = createSlice({
  name: "realTimeNotification",
  initialState: {
    likeNotification: [],
  },
  reducers: {
    setLikeNotification: (state, action) => {
      const payload = action.payload;
      if (!payload || typeof payload !== "object") return;

      if (payload.type === "like") {
        const exists = state.likeNotification.some(
          (item) =>
            item.userId === payload.userId && item.postId === payload.postId,
        );
        if (!exists) {
          state.likeNotification.unshift(payload);
        }
      } else if (payload.type === "dislike") {
        state.likeNotification = state.likeNotification.filter(
          (item) =>
            !(item.userId === payload.userId && item.postId === payload.postId),
        );
      } else if (payload.type === "follow") {
        const exists = state.likeNotification.some(
          (item) => item.userId === payload.userId && item.type === "follow",
        );
        if (!exists) {
          state.likeNotification.unshift(payload);
        }
      } else if (payload.type === "unfollow") {
        state.likeNotification = state.likeNotification.filter(
          (item) => !(item.userId === payload.userId && item.type === "follow"),
        );
      }
    },
    clearLikeNotifications: (state) => {
      state.likeNotification = [];
    },
  },
});

export const { setLikeNotification, clearLikeNotifications } = rtnSlice.actions;
export default rtnSlice.reducer;
