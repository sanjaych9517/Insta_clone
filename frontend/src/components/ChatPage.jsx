import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { setSelectedUser } from "@/redux/authSlice";
import { Button } from "./ui/button";
import { ArrowLeft, MessageCircle } from "lucide-react";
import Messages from "./Messages";
import { setMessages } from "@/redux/chatSlice";
import axios from "axios";

const ChatPage = () => {
  const [textMessage, setTextMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { user, suggestedUsers, selectedUser } = useSelector(
    (store) => store.auth,
  );
  const { onlineUsers, messagesByUser = {} } = useSelector(
    (store) => store.chat || {},
  );

  const dispatch = useDispatch();

  const sendMessageHandler = async (e, receiverID) => {
    if (e) e.preventDefault();
    const trimmed = textMessage.trim();
    if (!receiverID || !trimmed || sending) return;

    setErrorMsg("");
    try {
      setSending(true);
      const API_URL =
        import.meta.env.FRONTEND_CLIENT_URL || "http://localhost:8000";
      const res = await axios.post(
        `${API_URL}/api/v1/message/send/${receiverID}`,
        { textMessage: trimmed },
        {
          headers: { "Content-Type": "application/json" },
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
        <div className="overflow-y-auto h-[calc(100%-4rem)] px-2 space-y-1">
          {suggestedUsers?.map((suggestedUser) => {
            const isOnline = onlineUsers?.includes(suggestedUser?._id);
            return (
              <div
                key={suggestedUser?._id}
                onClick={() => {
                  setErrorMsg("");
                  dispatch(setSelectedUser(suggestedUser));
                }}
                className="flex gap-3 items-center p-2.5 hover:bg-gray-100 cursor-pointer rounded-lg"
              >
                <Avatar>
                  <AvatarImage
                    src={suggestedUser?.profilePicture || undefined}
                    alt={suggestedUser?.username || "user"}
                  />
                  <AvatarFallback>
                    {suggestedUser?.username?.slice(0, 2).toUpperCase() || "CN"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span className="font-medium text-sm truncate">
                    {suggestedUser?.username}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      isOnline ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {isOnline ? "online" : "offline"}
                  </span>
                </div>
              </div>
            );
          })}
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
