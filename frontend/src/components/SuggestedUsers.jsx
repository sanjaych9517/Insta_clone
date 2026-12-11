import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import axios from "axios";
import { toast } from "sonner";
import { syncFollowState } from "@/redux/authSlice";

const SuggestedUsers = () => {
  const { suggestedUsers, user } = useSelector((store) => store.auth);
  const [loadingId, setLoadingId] = useState(null);
  const dispatch = useDispatch();

  const followToggleHandler = async (targetUserId) => {
    if (!targetUserId || !user?._id || loadingId) return;
    try {
      setLoadingId(targetUserId);
      const API_URL =
        import.meta.env.FRONTEND_CLIENT_URL || "http://localhost:8000";
      const res = await axios.post(
        `${API_URL}/api/v1/user/followorunfollow/${targetUserId}`,
        {},
        { withCredentials: true },
      );
      if (res.data?.success) {
        const alreadyFollowing = Array.isArray(user.following)
          ? user.following.some(
              (id) => id?.toString() === targetUserId?.toString(),
            )
          : false;

        dispatch(
          syncFollowState({
            type: res.data.type || (alreadyFollowing ? "unfollow" : "follow"),
            followerId: user._id,
            targetUserId,
          }),
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="my-8">
      <div className="flex items-center justify-between text-sm mb-4">
        <h1 className="font-semibold text-gray-500">Suggested for you</h1>
      </div>

      <div className="space-y-3">
        {suggestedUsers?.length > 0 ? (
          suggestedUsers.map((suggestedUser) => {
            const isFollowing = Array.isArray(user?.following)
              ? user.following.some(
                  (id) => id?.toString() === suggestedUser?._id?.toString(),
                )
              : false;

            return (
              <div
                key={suggestedUser._id}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Link
                    to={`/profile/${suggestedUser?._id}`}
                    className="shrink-0"
                  >
                    <Avatar>
                      <AvatarImage
                        src={suggestedUser?.profilePicture || undefined}
                        alt={suggestedUser?.username || "user"}
                      />
                      <AvatarFallback>
                        {suggestedUser?.username?.slice(0, 2).toUpperCase() ||
                          "CN"}
                      </AvatarFallback>
                    </Avatar>
                  </Link>

                  <div className="min-w-0">
                    <h1 className="font-semibold text-sm truncate">
                      <Link to={`/profile/${suggestedUser?._id}`}>
                        {suggestedUser?.username}
                      </Link>
                    </h1>
                    <span className="text-gray-500 text-xs truncate block">
                      {suggestedUser?.bio || "Bio here..."}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={loadingId === suggestedUser._id}
                  onClick={() => followToggleHandler(suggestedUser._id)}
                  className={`text-xs font-bold cursor-pointer shrink-0 ${
                    isFollowing
                      ? "text-gray-600 hover:text-black"
                      : "text-[#3BADF8] hover:text-[#2b8bc9]"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              </div>
            );
          })
        ) : (
          <p className="text-xs text-gray-400">No suggested users found.</p>
        )}
      </div>
    </div>
  );
};

export default SuggestedUsers;
