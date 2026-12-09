import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import SuggestedUsers from "./SuggestedUsers";

const Rightsidebar = () => {
  const { user } = useSelector((store) => store.auth);

  return (
    <div className="my-8 px-4">
      <div className="flex items-center gap-3">
        <Link to={`/profile/${user?._id}`}>
          <Avatar>
            <AvatarImage
              src={user?.profilePicture || undefined}
              alt={user?.username || "user"}
            />
            <AvatarFallback>
              {user?.username?.slice(0, 2).toUpperCase() || "CN"}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="min-w-0">
          <h1 className="font-semibold text-sm truncate">
            <Link to={`/profile/${user?._id}`}>{user?.username}</Link>
          </h1>
          <span className="text-gray-600 text-xs truncate block">
            {user?.bio || "Bio here..."}
          </span>
        </div>
      </div>

      <SuggestedUsers />
    </div>
  );
};

export default Rightsidebar;
