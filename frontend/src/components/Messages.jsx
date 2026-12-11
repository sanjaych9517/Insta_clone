import React, { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import useGetAllMessage from "@/hooks/useGetAllMessage";
import { useSelector } from "react-redux";
import useGetRTM from "@/hooks/useGetRTM";

const Messages = ({ selectedUser }) => {
  useGetRTM();
  useGetAllMessage();

  const { user } = useSelector((store) => store.auth || {});
  const { messagesByUser = {} } = useSelector((store) => store.chat || {});
  const bottomRef = useRef(null);

  const currentMessages = selectedUser?._id
    ? messagesByUser[selectedUser._id] || []
    : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages.length, selectedUser?._id]);

  return (
    <div className="overflow-y-auto flex-1 p-4">
      <div className="flex justify-center mb-4">
        <div className="flex flex-col items-center justify-center">
          <Avatar className="h-20 w-20">
            <AvatarImage
              src={selectedUser?.profilePicture || undefined}
              alt={selectedUser?.username || "profile"}
            />
            <AvatarFallback>
              {selectedUser?.username?.slice(0, 2).toUpperCase() || "CN"}
            </AvatarFallback>
          </Avatar>
          <span className="font-semibold mt-2">{selectedUser?.username}</span>
          <Link to={`/profile/${selectedUser?._id}`}>
            <Button className="h-8 my-2" variant="secondary">
              View Profile
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {Array.isArray(currentMessages) &&
          currentMessages.map((msg, index) => {
            const content =
              typeof msg === "string"
                ? msg
                : (msg?.message ?? msg?.textMessage ?? msg?.text ?? "");
            const senderId =
              typeof msg?.senderId === "object"
                ? msg?.senderId?._id
                : msg?.senderId;
            const isSender = Boolean(user?._id && senderId === user._id);

            return (
              <div
                key={msg?._id || index}
                className={`flex ${isSender ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-3.5 py-2 rounded-2xl max-w-[75%] sm:max-w-xs wrap-break-word text-sm ${
                    isSender
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-black"
                  }`}
                >
                  {content}
                </div>
              </div>
            );
          })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default Messages;
