import { createSlice } from "@reduxjs/toolkit";

const normalizeId = (val) => {
  if (!val) return "";
  if (typeof val === "object" && val._id) return String(val._id);
  return String(val);
};

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    suggestedUsers: [],
    userProfile: null,
    selectedUser: null,
  },
  reducers: {
    setAuthUser: (state, action) => {
      state.user = action.payload;
    },
    setSuggestedUsers: (state, action) => {
      state.suggestedUsers = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    setUserProfile: (state, action) => {
      state.userProfile = action.payload;
    },
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    syncFollowState: (state, action) => {
      const { type, followerId, targetUserId } = action.payload || {};
      if (!followerId || !targetUserId) return;

      const followerStr = normalizeId(followerId);
      const targetStr = normalizeId(targetUserId);
      const isFollow = type === "follow";

      const updateList = (arr) => {
        const list = Array.isArray(arr) ? arr : [];
        if (isFollow) {
          return list.some((item) => normalizeId(item) === followerStr)
            ? list
            : [...list, followerStr];
        }
        return list.filter((item) => normalizeId(item) !== followerStr);
      };

      const updateFollowingList = (arr) => {
        const list = Array.isArray(arr) ? arr : [];
        if (isFollow) {
          return list.some((item) => normalizeId(item) === targetStr)
            ? list
            : [...list, targetStr];
        }
        return list.filter((item) => normalizeId(item) !== targetStr);
      };

      if (state.user && normalizeId(state.user._id) === targetStr) {
        state.user = {
          ...state.user,
          followers: updateList(state.user.followers),
        };
      }

      if (state.user && normalizeId(state.user._id) === followerStr) {
        state.user = {
          ...state.user,
          following: updateFollowingList(state.user.following),
        };
      }

      if (
        state.userProfile &&
        normalizeId(state.userProfile._id) === targetStr
      ) {
        state.userProfile = {
          ...state.userProfile,
          followers: updateList(state.userProfile.followers),
        };
      }

      if (
        state.userProfile &&
        normalizeId(state.userProfile._id) === followerStr
      ) {
        state.userProfile = {
          ...state.userProfile,
          following: updateFollowingList(state.userProfile.following),
        };
      }

      if (Array.isArray(state.suggestedUsers)) {
        state.suggestedUsers = state.suggestedUsers.map((u) => {
          if (normalizeId(u?._id) !== targetStr) return u;
          return {
            ...u,
            followers: updateList(u.followers),
          };
        });
      }
    },
  },
});

export const {
  setAuthUser,
  setSuggestedUsers,
  setUserProfile,
  setSelectedUser,
  syncFollowState,
} = authSlice.actions;

export default authSlice.reducer;
