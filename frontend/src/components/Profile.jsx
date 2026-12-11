import React, { useState } from "react";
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
} from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import axios from "axios";
import { toast } from "sonner";
import { setAuthUser, setUserProfile } from "@/redux/authSlice";

const Profile = () => {
  const params = useParams();
  const userId = params.id;
  useGetUserProfile(userId);
  const [activeTab, setActiveTab] = useState("posts");
  const [openMenu, setOpenMenu] = useState(false);

  const { userProfile, user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isLoggedInUserProfile = user?._id === userProfile?._id;
  const isFollowing = user?.following?.includes(userProfile?._id);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Logout Handler (same as LeftSidebar)
  const logoutHandler = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/v1/user/logout", {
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
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  // Follow / Unfollow Handler
  const followOrUnfollowHandler = async () => {
    try {
      const API_URL =
        import.meta.env.FRONTEND_CLIENT_URL || "http://localhost:8000";
      const res = await axios.post(
        `${API_URL}/api/v1/user/followorunfollow/${userProfile?._id}`,
        {},
        { withCredentials: true },
      );
      if (res.data.success) {
        const updatedFollowing = isFollowing
          ? user.following.filter((id) => id !== userProfile._id)
          : [...user.following, userProfile._id];

        dispatch(setAuthUser({ ...user, following: updatedFollowing }));

        const updatedFollowers = isFollowing
          ? userProfile.followers.filter((id) => id !== user._id)
          : [...userProfile.followers, user._id];

        dispatch(
          setUserProfile({ ...userProfile, followers: updatedFollowers }),
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const displayedPost =
    activeTab === "posts" ? userProfile?.posts : userProfile?.bookmarks;

  return (
    <div className="flex max-w-5xl justify-center mx-auto pl-0 md:pl-10 px-4">
      <div className="flex flex-col gap-10 md:gap-20 p-4 md:p-8 w-full">
        {/* Mobile Top Header with Username & Three-Dot Menu */}
        <div className="flex md:hidden items-center justify-between border-b pb-3">
          <span className="font-bold text-lg">{userProfile?.username}</span>

          {isLoggedInUserProfile && (
            <Dialog open={openMenu} onOpenChange={setOpenMenu}>
              <DialogTrigger asChild>
                <button className="p-1 rounded-full hover:bg-gray-100">
                  <MoreVertical className="w-6 h-6 cursor-pointer" />
                </button>
              </DialogTrigger>
              <DialogContent className="flex flex-col items-center text-sm text-center max-w-xs rounded-xl p-0 overflow-hidden">
                <Link
                  to="/account/edit"
                  onClick={() => setOpenMenu(false)}
                  className="w-full py-3.5 border-b font-medium hover:bg-gray-50"
                >
                  Edit Profile
                </Link>
                <button
                  onClick={() => {
                    setOpenMenu(false);
                    logoutHandler();
                  }}
                  className="w-full py-3.5 text-[#ED4956] font-bold flex items-center justify-center gap-2 hover:bg-gray-50 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
                <button
                  onClick={() => setOpenMenu(false)}
                  className="w-full py-3.5 border-t text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Profile Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <section className="flex items-center justify-center">
            <Avatar className="h-24 w-24 md:h-32 md:w-32">
              <AvatarImage
                src={userProfile?.profilePicture}
                alt="profilephoto"
              />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </section>

          <section>
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden md:inline font-semibold text-lg">
                  {userProfile?.username}
                </span>
                {isLoggedInUserProfile ? (
                  <>
                    <Link to="/account/edit">
                      <Button
                        variant="secondary"
                        className="hover:bg-gray-200 h-8"
                      >
                        Edit profile
                      </Button>
                    </Link>
                    <Button
                      variant="secondary"
                      className="hover:bg-gray-200 h-8"
                    >
                      View archive
                    </Button>
                    <Button
                      variant="secondary"
                      className="hover:bg-gray-200 h-8"
                    >
                      Ad tools
                    </Button>
                  </>
                ) : isFollowing ? (
                  <>
                    <Button
                      onClick={followOrUnfollowHandler}
                      variant="secondary"
                      className="h-8"
                    >
                      Unfollow
                    </Button>
                    <Link to="/chat">
                      <Button variant="secondary" className="h-8">
                        Message
                      </Button>
                    </Link>
                  </>
                ) : (
                  <Button
                    onClick={followOrUnfollowHandler}
                    className="bg-[#0095F6] hover:bg-[#3192d2] h-8"
                  >
                    Follow
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-4 text-sm md:text-base">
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

              <div className="flex flex-col gap-1">
                <span className="font-semibold">
                  {userProfile?.bio || "bio here..."}
                </span>
                <Badge className="w-fit" variant="secondary">
                  <AtSign className="w-4 h-4" />{" "}
                  <span className="pl-1">{userProfile?.username}</span>
                </Badge>
              </div>
            </div>
          </section>
        </div>

        {/* Posts & Saved Tabs */}
        <div className="border-t border-t-gray-200">
          <div className="flex items-center justify-center gap-10 text-sm">
            <span
              className={`py-3 cursor-pointer ${
                activeTab === "posts" ? "font-bold border-t-2 border-black" : ""
              }`}
              onClick={() => handleTabChange("posts")}
            >
              POSTS
            </span>
            <span
              className={`py-3 cursor-pointer ${
                activeTab === "saved" ? "font-bold border-t-2 border-black" : ""
              }`}
              onClick={() => handleTabChange("saved")}
            >
              SAVED
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {displayedPost?.map((post) => {
              return (
                <div key={post?._id} className="relative group cursor-pointer">
                  <img
                    src={post.image}
                    alt="postimage"
                    className="rounded-sm my-2 w-full aspect-square object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex items-center text-white space-x-4">
                      <button className="flex items-center gap-2 hover:text-gray-300">
                        <Heart />
                        <span>{post?.likes?.length}</span>
                      </button>
                      <button className="flex items-center gap-2 hover:text-gray-300">
                        <MessageCircle />
                        <span>{post?.comments?.length}</span>
                      </button>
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
