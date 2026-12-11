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
            item.type === "like" &&
            item.userId === payload.userId &&
            item.postId === payload.postId,
        );
        if (!exists) {
          state.likeNotification.unshift({
            ...payload,
            notifId:
              payload.notifId || `like-${payload.userId}-${payload.postId}`,
          });
        }
      } else if (payload.type === "dislike") {
        state.likeNotification = state.likeNotification.filter(
          (item) =>
            !(
              item.type === "like" &&
              item.userId === payload.userId &&
              item.postId === payload.postId
            ),
        );
      } else if (payload.type === "comment") {
        const exists = state.likeNotification.some(
          (item) =>
            item.type === "comment" &&
            ((payload.commentId && item.commentId === payload.commentId) ||
              (item.notifId &&
                payload.notifId &&
                item.notifId === payload.notifId)),
        );
        if (!exists) {
          state.likeNotification.unshift({
            ...payload,
            notifId:
              payload.notifId ||
              `comment-${payload.commentId || `${payload.userId}-${payload.postId}-${Date.now()}`}`,
          });
        }
      } else if (payload.type === "follow") {
        const exists = state.likeNotification.some(
          (item) => item.userId === payload.userId && item.type === "follow",
        );
        if (!exists) {
          state.likeNotification.unshift({
            ...payload,
            notifId: payload.notifId || `follow-${payload.userId}`,
          });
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
