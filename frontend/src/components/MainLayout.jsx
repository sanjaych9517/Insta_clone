import React, { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import LeftSidebar from "./LeftSidebar";

const MainLayout = () => {
  const { user } = useSelector((store) => store.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white text-black">
      <LeftSidebar />
      <main className="md:ml-[16%] pb-16 md:pb-0 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
