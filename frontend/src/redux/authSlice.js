import { createSlice } from "@reduxjs/toolkit";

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

      const followerStr = followerId.toString();
      const targetStr = targetUserId.toString();

      // Agar current logged-in user hi targetUser hai, to uske followers list ko real-time update karein
      if (state.user?._id?.toString() === targetStr) {
        const currentFollowers = Array.isArray(state.user.followers)
          ? state.user.followers
          : [];
        state.user = {
          ...state.user,
          followers:
            type === "follow"
              ? currentFollowers.some((id) => id?.toString() === followerStr)
                ? currentFollowers
                : [...currentFollowers, followerStr]
              : currentFollowers.filter((id) => id?.toString() !== followerStr),
        };
      }

      // Agar current logged-in user hi follower hai, to uske following list ko update karein
      if (state.user?._id?.toString() === followerStr) {
        const currentFollowing = Array.isArray(state.user.following)
          ? state.user.following
          : [];
        state.user = {
          ...state.user,
          following:
            type === "follow"
              ? currentFollowing.some((id) => id?.toString() === targetStr)
                ? currentFollowing
                : [...currentFollowing, targetStr]
              : currentFollowing.filter((id) => id?.toString() !== targetStr),
        };
      }

      // Agar open profile targetUser ki hai, to uske followers count/array ko update karein
      if (state.userProfile?._id?.toString() === targetStr) {
        const currentProfileFollowers = Array.isArray(
          state.userProfile.followers,
        )
          ? state.userProfile.followers
          : [];
        state.userProfile = {
          ...state.userProfile,
          followers:
            type === "follow"
              ? currentProfileFollowers.some(
                  (id) => id?.toString() === followerStr,
                )
                ? currentProfileFollowers
                : [...currentProfileFollowers, followerStr]
              : currentProfileFollowers.filter(
                  (id) => id?.toString() !== followerStr,
                ),
        };
      }

      // Agar open profile follower ki hai, to uske following count/array ko update karein
      if (state.userProfile?._id?.toString() === followerStr) {
        const currentProfileFollowing = Array.isArray(
          state.userProfile.following,
        )
          ? state.userProfile.following
          : [];
        state.userProfile = {
          ...state.userProfile,
          following:
            type === "follow"
              ? currentProfileFollowing.some(
                  (id) => id?.toString() === targetStr,
                )
                ? currentProfileFollowing
                : [...currentProfileFollowing, targetStr]
              : currentProfileFollowing.filter(
                  (id) => id?.toString() !== targetStr,
                ),
        };
      }

      // Suggested users list mein targetUser ke followers update karein
      if (Array.isArray(state.suggestedUsers)) {
        state.suggestedUsers = state.suggestedUsers.map((u) => {
          if (u?._id?.toString() !== targetStr) return u;
          const uFollowers = Array.isArray(u.followers) ? u.followers : [];
          return {
            ...u,
            followers:
              type === "follow"
                ? uFollowers.some((id) => id?.toString() === followerStr)
                  ? uFollowers
                  : [...uFollowers, followerStr]
                : uFollowers.filter((id) => id?.toString() !== followerStr),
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
