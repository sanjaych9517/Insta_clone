import React from "react";
import Post from "./Post";
import { useSelector } from "react-redux";

const Posts = () => {
  const { posts } = useSelector((store) => store.post);

  return (
    <div className="w-full max-w-md space-y-6">
      {Array.isArray(posts) && posts.length > 0 ? (
        posts.map((post) => <Post key={post._id} post={post} />)
      ) : (
        <p className="text-center text-sm text-gray-500 py-10">
          No posts available yet.
        </p>
      )}
    </div>
  );
};

export default Posts;
