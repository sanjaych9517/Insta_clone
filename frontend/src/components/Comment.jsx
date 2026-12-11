import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const Comment = ({ comment }) => {
  return (
    <div className="flex items-start gap-2.5">
      <Avatar className="w-7 h-7 shrink-0">
        <AvatarImage
          src={comment?.author?.profilePicture || undefined}
          alt={comment?.author?.username || "commenter"}
        />
        <AvatarFallback>
          {comment?.author?.username?.slice(0, 2).toUpperCase() || "CN"}
        </AvatarFallback>
      </Avatar>
      <p className="text-sm wrap-break-word">
        <span className="font-semibold mr-1.5">
          {comment?.author?.username}
        </span>
        <span>{comment?.text}</span>
      </p>
    </div>
  );
};

export default Comment;
