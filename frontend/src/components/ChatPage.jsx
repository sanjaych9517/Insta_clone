import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { setSelectedUser, syncFollowState } from "@/redux/authSlice";
import { Button } from "./ui/button";
import { ArrowLeft, MessageCircle, MoreVertical } from "lucide-react";
import Messages from "./Messages";
import { clearChat, setMessages } from "@/redux/chatSlice";
import axios from "axios";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_BACKEND_URL;

const normalizeId = (val) => {
  if (!val) return "";
  if (typeof val === "object" && val._id) return String(val._id);
  return String(val);
};

const ChatPage = () => {
  const [textMessage, setTextMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [followLoadingId, setFollowLoadingId] = useState(null);
  const [clearingUserId, setClearingUserId] = useState(null);
  const [openMenuUserId, setOpenMenuUserId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const menuContainerRef = useRef(null);

  const { user, suggestedUsers, selectedUser } = useSelector(
    (store) => store.auth,
  );
  const {
    onlineUsers,
    messagesByUser = {},
    recentChatUserIds = [],
  } = useSelector((store) => store.chat || {});

  const dispatch = useDispatch();

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target)
      ) {
        setOpenMenuUserId(null);
      }
    };

    if (openMenuUserId) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openMenuUserId]);

  const { recentChatUsers, suggestedOnlyUsers } = useMemo(() => {
    const usersList = Array.isArray(suggestedUsers) ? suggestedUsers : [];
    const currentUserId = normalizeId(user?._id);

    // Sirf un users ko recent chat maanein jinke saath actual messages maujood hain
    const activeChatIdSet = new Set();
    Object.entries(messagesByUser || {}).forEach(([uid, msgs]) => {
      if (Array.isArray(msgs) && msgs.length > 0) {
        const id = normalizeId(uid);
        if (id && id !== currentUserId) {
          activeChatIdSet.add(id);
        }
      }
    });

    const userMap = new Map();
    usersList.forEach((u) => {
      const id = normalizeId(u?._id);
      if (id && id !== currentUserId) {
        userMap.set(id, u);
      }
    });

    const normalizedRecentIds = (
      Array.isArray(recentChatUserIds) ? recentChatUserIds : []
    )
      .map(normalizeId)
      .filter((id) => id && activeChatIdSet.has(id));

    const orderedRecentIds = [
      ...normalizedRecentIds,
      ...Array.from(activeChatIdSet).filter(
        (id) => !normalizedRecentIds.includes(id),
      ),
    ];

    const recent = orderedRecentIds
      .map((id) => userMap.get(id))
      .filter(Boolean);

    const recentIdSet = new Set(recent.map((u) => normalizeId(u?._id)));
    const suggestedOnly = usersList.filter(
      (u) => !recentIdSet.has(normalizeId(u?._id)),
    );

    return {
      recentChatUsers: recent,
      suggestedOnlyUsers: suggestedOnly,
    };
  }, [suggestedUsers, messagesByUser, recentChatUserIds, user?._id]);

  const followToggleHandler = async (e, targetUser) => {
    e.stopPropagation();
    const targetUserId = targetUser?._id;
    if (!targetUserId || !user?._id || followLoadingId) return;

    const isFollowing = Array.isArray(user?.following)
      ? user.following.some(
          (id) => normalizeId(id) === normalizeId(targetUserId),
        )
      : false;

    try {
      setFollowLoadingId(targetUserId);
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      const res = await axios.post(
        `${API_URL}/api/v1/user/followorunfollow/${targetUserId}`,
        {},
        { withCredentials: true, headers },
      );

      if (res.data?.success) {
        dispatch(
          syncFollowState({
            type: res.data.type || (isFollowing ? "unfollow" : "follow"),
            followerId: user._id,
            targetUserId,
          }),
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Action failed");
    } finally {
      setFollowLoadingId(null);
    }
  };

  const clearChatHandler = async (e, targetUser) => {
    e.stopPropagation();
    const targetUserId = targetUser?._id;
    if (!targetUserId || clearingUserId) return;

    try {
      setClearingUserId(targetUserId);
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      await axios.delete(`${API_URL}/api/v1/message/clear/${targetUserId}`, {
        withCredentials: true,
        headers,
      });

      dispatch(clearChat(targetUserId));
      if (normalizeId(selectedUser?._id) === normalizeId(targetUserId)) {
        dispatch(setSelectedUser(null));
      }
      setOpenMenuUserId(null);
      toast.success("Chat cleared");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to clear chat");
    } finally {
      setClearingUserId(null);
    }
  };

  const sendMessageHandler = async (e, receiverID) => {
    if (e) e.preventDefault();
    const trimmed = textMessage.trim();
    if (!receiverID || !trimmed || sending) return;

    setErrorMsg("");
    try {
      setSending(true);
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const res = await axios.post(
        `${API_URL}/api/v1/message/send/${receiverID}`,
        { textMessage: trimmed },
        {
          headers,
          withCredentials: true,
        },
      );

      if (res.data?.success) {
        const createdMessage = res.data.newMessage ??
          res.data.newMessages ??
          res.data.message ?? {
            _id: Date.now().toString(),
            message: trimmed,
            textMessage: trimmed,
            senderId: user?._id,
            receiverId: receiverID,
          };

        const currentMessages = Array.isArray(messagesByUser[receiverID])
          ? messagesByUser[receiverID]
          : [];

        dispatch(
          setMessages({
            userId: receiverID,
            messages: [...currentMessages, createdMessage],
          }),
        );
        setTextMessage("");
      } else {
        setErrorMsg(res.data?.message || "Message send nahi ho paya.");
      }
    } catch (error) {
      const serverMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Network ya server error aaya.";
      setErrorMsg(serverMsg);
      console.error("Send message error:", error?.response?.data || error);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    return () => {
      dispatch(setSelectedUser(null));
    };
  }, [dispatch]);

  const renderUserRow = (targetUser, options = {}) => {
    const {
      showFollowButton = false,
      showRecentMenu = false,
      showOnlineStatus = true,
    } = options;
    const isOnline = onlineUsers?.some(
      (id) => normalizeId(id) === normalizeId(targetUser?._id),
    );
    const isFollowing = Array.isArray(user?.following)
      ? user.following.some(
          (id) => normalizeId(id) === normalizeId(targetUser?._id),
        )
      : false;
    const isMenuOpen =
      normalizeId(openMenuUserId) === normalizeId(targetUser?._id);

    return (
      <div
        key={targetUser?._id}
        onClick={() => {
          setOpenMenuUserId(null);
          setErrorMsg("");
          dispatch(setSelectedUser(targetUser));
        }}
        className="flex items-center justify-between gap-2 p-2.5 hover:bg-gray-100 cursor-pointer rounded-lg relative"
      >
        <div className="flex gap-3 items-center min-w-0">
          <Avatar>
            <AvatarImage
              src={targetUser?.profilePicture || undefined}
              alt={targetUser?.username || "user"}
            />
            <AvatarFallback>
              {targetUser?.username?.slice(0, 2).toUpperCase() || "CN"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="font-medium text-sm truncate">
              {targetUser?.username}
            </span>
            {showOnlineStatus && (
              <span
                className={`text-xs font-semibold ${
                  isOnline ? "text-green-600" : "text-red-500"
                }`}
              >
                {isOnline ? "online" : "offline"}
              </span>
            )}
          </div>
        </div>

        {showFollowButton && (
          <button
            type="button"
            disabled={followLoadingId === targetUser?._id}
            onClick={(e) => followToggleHandler(e, targetUser)}
            className={`text-xs font-bold cursor-pointer shrink-0 px-2 py-1 ${
              isFollowing
                ? "text-gray-600 hover:text-black"
                : "text-[#3BADF8] hover:text-[#2b8bc9]"
            }`}
          >
            {isFollowing ? "Following" : "Follow"}
          </button>
        )}

        {showRecentMenu && (
          <div
            ref={isMenuOpen ? menuContainerRef : null}
            onClick={(e) => e.stopPropagation()}
            className="relative shrink-0"
          >
            <button
              type="button"
              aria-label="Chat options"
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuUserId((prev) =>
                  normalizeId(prev) === normalizeId(targetUser?._id)
                    ? null
                    : targetUser?._id,
                );
              }}
              className="p-1.5 rounded-full hover:bg-gray-200 cursor-pointer text-gray-600"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 mt-1 w-36 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden py-1"
              >
                <button
                  type="button"
                  disabled={clearingUserId === targetUser?._id}
                  onClick={(e) => clearChatHandler(e, targetUser)}
                  className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 hover:bg-gray-100 cursor-pointer"
                >
                  {clearingUserId === targetUser?._id
                    ? "Clearing..."
                    : "Clear chat"}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuUserId(null);
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-screen bg-white">
      {/* Users List */}
      <section
        className={`${
          selectedUser ? "hidden md:block" : "block"
        } w-full md:w-1/3 lg:w-1/4 py-4 md:py-6 border-r border-gray-200`}
      >
        <h1 className="font-bold mb-3 px-4 text-lg">{user?.username}</h1>
        <hr className="mb-3 border-gray-200" />
        <div className="overflow-y-auto h-[calc(100%-4rem)] px-2 space-y-4">
          {/* Recent Chat Section */}
          <div>
            <h2 className="px-2.5 mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Recent Chat
            </h2>
            {recentChatUsers.length > 0 ? (
              <div className="space-y-1">
                {recentChatUsers.map((chatUser) =>
                  renderUserRow(chatUser, {
                    showFollowButton: false,
                    showRecentMenu: true,
                    showOnlineStatus: true,
                  }),
                )}
              </div>
            ) : (
              <p className="px-2.5 text-xs text-gray-400">No recent chats</p>
            )}
          </div>

          {/* Suggested User Section */}
          <div>
            <h2 className="px-2.5 mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Suggested User
            </h2>
            {suggestedOnlyUsers.length > 0 ? (
              <div className="space-y-1">
                {suggestedOnlyUsers.map((sugUser) =>
                  renderUserRow(sugUser, {
                    showFollowButton: true,
                    showRecentMenu: false,
                    showOnlineStatus: false,
                  }),
                )}
              </div>
            ) : (
              <p className="px-2.5 text-xs text-gray-400">No suggested users</p>
            )}
          </div>
        </div>
      </section>

      {/* Active Chat Box */}
      {selectedUser ? (
        <section className="flex-1 flex flex-col h-full min-w-0">
          <div className="flex gap-3 items-center px-3 py-2.5 border-b border-gray-200 bg-white sticky top-0 z-10">
            <button
              type="button"
              onClick={() => dispatch(setSelectedUser(null))}
              className="md:hidden p-1 rounded-full hover:bg-gray-100"
              aria-label="Back to users"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Avatar className="w-10 h-10">
              <AvatarImage
                src={selectedUser?.profilePicture || undefined}
                alt={selectedUser?.username || "user"}
              />
              <AvatarFallback>
                {selectedUser?.username?.slice(0, 2).toUpperCase() || "CN"}
              </AvatarFallback>
            </Avatar>
            <span className="font-semibold text-sm">
              {selectedUser?.username}
            </span>
          </div>

          <Messages selectedUser={selectedUser} />

          {errorMsg && (
            <div className="px-4 py-1 text-xs text-red-600">{errorMsg}</div>
          )}

          <div className="flex items-center gap-2 p-3 border-t border-gray-200 bg-white">
            <input
              value={textMessage}
              onChange={(e) => setTextMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  sendMessageHandler(e, selectedUser?._id);
                }
              }}
              type="text"
              className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm outline-none focus:border-blue-500"
              placeholder="Messages..."
            />
            <Button
              type="button"
              disabled={sending || !textMessage.trim()}
              onClick={(e) => sendMessageHandler(e, selectedUser?._id)}
              className="rounded-full"
            >
              Send
            </Button>
          </div>
        </section>
      ) : (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center text-center px-4">
          <MessageCircle className="w-24 h-24 my-3 text-gray-400" />
          <h1 className="font-semibold text-xl">Your messages</h1>
          <span className="text-sm text-gray-500">
            Send a message to start a chat
          </span>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
