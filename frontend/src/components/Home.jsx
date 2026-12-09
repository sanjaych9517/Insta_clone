import React from "react";
import Feed from "./Feed";
import Rightsidebar from "./Rightsidebar";
import useGetAllPost from "@/hooks/useGetAllPost";
import useGetSuggestedUsers from "@/hooks/useGetSuggestedUsers";

const Home = () => {
  useGetAllPost();
  useGetSuggestedUsers();

  return (
    <div className="flex flex-col lg:flex-row justify-between max-w-6xl mx-auto px-2 sm:px-4">
      <div className="flex-1 min-w-0">
        <Feed />
      </div>
      <div className="hidden lg:block w-80 shrink-0">
        <Rightsidebar />
      </div>
    </div>
  );
};

export default Home;
