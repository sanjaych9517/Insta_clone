import React, { useState, useRef, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import useGetUserProfile from "@/hooks/useGetUserProfile";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import {
  AtSign,
  Heart,
  MessageCircle,
  MoreVertical,
  LogOut,
  Pencil,
  X,
  Grid,
  Bookmark,
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { setAuthUser, setUserProfile } from "@/redux/authSlice";
import { setPosts, setSelectedPost } from "@/redux/postSlice";

const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

const Profile = () => {
  const params = useParams();
  const userId = params.id;
  useGetUserProfile(userId);

  const [activeTab, setActiveTab] = useState("posts");
  const [openMenu, setOpenMenu] = useState(false);
  const menuRef = useRef(null);

  const { userProfile, user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isLoggedInUserProfile = Boolean(
    user?._id && userProfile?._id && user._id === userProfile._id,
  );
  const isFollowing = Boolean(user?.following?.includes(userProfile?._id));

  // Bahar click karne par 3-dot menu band karne ke liye
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false);
      }
    };
    if (openMenu) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openMenu]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Logout Handler
  const logoutHandler = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/v1/user/logout`, {
        withCredentials: true,
      });
      if (res.data.success) {
        dispatch(setAuthUser(null));
        dispatch(setSelectedPost(null));
        dispatch(setPosts([]));
        navigate("/login");
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Logout failed");
    }
  };

  // Follow / Unfollow Handler
  const followOrUnfollowHandler = async () => {
    if (!userProfile?._id) return;
    try {
      const res = await axios.post(
        `${API_URL}/api/v1/user/followorunfollow/${userProfile._id}`,
        {},
        { withCredentials: true },
      );
      if (res.data.success) {
        const currentFollowing = Array.isArray(user?.following)
          ? user.following
          : [];
        const updatedFollowing = isFollowing
          ? currentFollowing.filter((id) => id !== userProfile._id)
          : [...currentFollowing, userProfile._id];

        dispatch(setAuthUser({ ...user, following: updatedFollowing }));

        const currentFollowers = Array.isArray(userProfile?.followers)
          ? userProfile.followers
          : [];
        const updatedFollowers = isFollowing
          ? currentFollowers.filter((id) => id !== user?._id)
          : [...currentFollowers, user?._id];

        dispatch(
          setUserProfile({ ...userProfile, followers: updatedFollowers }),
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };

  const displayedPost =
    activeTab === "posts" ? userProfile?.posts : userProfile?.bookmarks;

  const displayUsername = userProfile?.username || user?.username || "Profile";

  return (
    <div className="flex max-w-5xl justify-center mx-auto pl-0 md:pl-10 md:px-4 bg-white min-h-screen">
      <div className="flex flex-col gap-4 md:gap-16 pb-16 md:p-8 w-full">
        {/* Mobile Top Bar (Instagram style: username + 3-dot menu) */}
        <div className="sticky top-0 z-30 flex md:hidden items-center justify-between bg-white/95 backdrop-blur border-b border-gray-200 px-4 py-2.5">
          <span className="font-bold text-lg tracking-tight truncate">
            {displayUsername}
          </span>

          {isLoggedInUserProfile && (
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                aria-label="Open profile options"
                onClick={() => setOpenMenu((prev) => !prev)}
                className="p-1.5 rounded-full hover:bg-gray-100 active:bg-gray-200 cursor-pointer"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {openMenu && (
                <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden text-sm">
                  <Link
                    to="/account/edit"
                    onClick={() => setOpenMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-3 font-medium text-gray-800 hover:bg-gray-50 border-b border-gray-100"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit Profile
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(false);
                      logoutHandler();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-3 font-bold text-[#ED4956] hover:bg-gray-50 border-b border-gray-100 cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenMenu(false)}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-gray-600 hover:bg-gray-50 cursor-pointer text-left"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Info Section */}
        <div className="px-4 md:px-0 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-center">
            {/* Mobile: Avatar left + Stats right | Desktop: Centered Avatar */}
            <section className="flex items-center justify-between md:justify-center gap-6 md:col-span-1">
              <Avatar className="h-20 w-20 sm:h-24 sm:w-24 md:h-36 md:w-36 shrink-0 ring-1 ring-gray-200">
                <AvatarImage
                  src={userProfile?.profilePicture}
                  alt="profilephoto"
                />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>

              {/* Mobile Stats Row (Instagram style beside avatar) */}
              <div className="flex md:hidden items-center justify-around flex-1 text-center">
                <div className="flex flex-col">
                  <span className="font-bold text-sm leading-tight">
                    {userProfile?.posts?.length || 0}
                  </span>
                  <span className="text-xs text-gray-600">posts</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm leading-tight">
                    {userProfile?.followers?.length || 0}
                  </span>
                  <span className="text-xs text-gray-600">followers</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm leading-tight">
                    {userProfile?.following?.length || 0}
                  </span>
                  <span className="text-xs text-gray-600">following</span>
                </div>
              </div>
            </section>

            {/* Desktop Details & Actions */}
            <section className="hidden md:block md:col-span-2">
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-xl">
                    {userProfile?.username}
                  </span>

                  {isLoggedInUserProfile ? (
                    <Link to="/account/edit">
                      <Button
                        variant="secondary"
                        className="hover:bg-gray-200 h-9 px-4 text-sm font-semibold"
                      >
                        Edit profile
                      </Button>
                    </Link>
                  ) : isFollowing ? (
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={followOrUnfollowHandler}
                        variant="secondary"
                        className="h-9 px-4 text-sm font-semibold"
                      >
                        Unfollow
                      </Button>
                      <Link to="/chat">
                        <Button
                          variant="secondary"
                          className="h-9 px-4 text-sm font-semibold"
                        >
                          Message
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <Button
                      onClick={followOrUnfollowHandler}
                      className="bg-[#0095F6] hover:bg-[#3192d2] h-9 px-5 text-sm font-semibold"
                    >
                      Follow
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-8 text-base">
                  <p>
                    <span className="font-semibold">
                      {userProfile?.posts?.length || 0}{" "}
                    </span>
                    posts
                  </p>
                  <p>
                    <span className="font-semibold">
                      {userProfile?.followers?.length || 0}{" "}
                    </span>
                    followers
                  </p>
                  <p>
                    <span className="font-semibold">
                      {userProfile?.following?.length || 0}{" "}
                    </span>
                    following
                  </p>
                </div>

                <div className="flex flex-col gap-1.5 max-w-md">
                  <span className="font-semibold text-sm wrap-break-word">
                    {userProfile?.bio || "bio here..."}
                  </span>
                  <Badge className="w-fit" variant="secondary">
                    <AtSign className="w-3.5 h-3.5" />
                    <span className="pl-1 text-xs">
                      {userProfile?.username}
                    </span>
                  </Badge>
                </div>
              </div>
            </section>
          </div>

          {/* Mobile Bio + Username Handle + Action Button */}
          <div className="flex flex-col gap-2.5 md:hidden">
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-sm leading-snug wrap-break-word">
                {userProfile?.bio || "bio here..."}
              </span>
              <Badge className="w-fit mt-0.5" variant="secondary">
                <AtSign className="w-3 h-3" />
                <span className="pl-1 text-xs">{displayUsername}</span>
              </Badge>
            </div>

            {isLoggedInUserProfile ? (
              <Link to="/account/edit" className="w-full mt-1">
                <Button
                  variant="secondary"
                  className="w-full h-8 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200"
                >
                  Edit profile
                </Button>
              </Link>
            ) : isFollowing ? (
              <div className="grid grid-cols-2 gap-2 mt-1">
                <Button
                  onClick={followOrUnfollowHandler}
                  variant="secondary"
                  className="w-full h-8 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200"
                >
                  Unfollow
                </Button>
                <Link to="/chat" className="w-full">
                  <Button
                    variant="secondary"
                    className="w-full h-8 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200"
                  >
                    Message
                  </Button>
                </Link>
              </div>
            ) : (
              <Button
                onClick={followOrUnfollowHandler}
                className="w-full mt-1 bg-[#0095F6] hover:bg-[#3192d2] h-8 text-xs font-semibold rounded-lg"
              >
                Follow
              </Button>
            )}
          </div>
        </div>

        {/* Posts & Saved Tabs (Instagram style icon tabs on mobile) */}
        <div className="border-t border-gray-200">
          <div className="grid grid-cols-2 md:flex md:items-center md:justify-center md:gap-14 text-xs sm:text-sm tracking-wider">
            <button
              type="button"
              className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer border-b md:border-b-0 ${
                activeTab === "posts"
                  ? "font-bold text-black border-b-2 border-black md:border-t-2 md:border-black"
                  : "text-gray-500 border-transparent"
              }`}
              onClick={() => handleTabChange("posts")}
            >
              <Grid className="w-4 h-4 md:hidden" />
              <span>POSTS</span>
            </button>
            <button
              type="button"
              className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer border-b md:border-b-0 ${
                activeTab === "saved"
                  ? "font-bold text-black border-b-2 border-black md:border-t-2 md:border-black"
                  : "text-gray-500 border-transparent"
              }`}
              onClick={() => handleTabChange("saved")}
            >
              <Bookmark className="w-4 h-4 md:hidden" />
              <span>SAVED</span>
            </button>
          </div>

          {/* 3-Column Square Grid */}
          <div className="grid grid-cols-3 gap-0.5 md:gap-2">
            {displayedPost?.map((post) => {
              return (
                <div key={post?._id} className="relative group cursor-pointer">
                  <img
                    src={post.image}
                    alt="postimage"
                    className="w-full aspect-square object-cover md:rounded-sm"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className="flex items-center text-white space-x-3 sm:space-x-4 text-xs sm:text-sm font-semibold">
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4 fill-white" />
                        <span>{post?.likes?.length || 0}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>{post?.comments?.length || 0}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
