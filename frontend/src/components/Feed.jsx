import React from "react";
import Posts from "./Posts";

const Feed = () => {
  return (
    <div className="my-4 sm:my-8 flex flex-col items-center w-full px-2">
      <Posts />
    </div>
  );
};

export default Feed;
