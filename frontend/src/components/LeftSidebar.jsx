import {
  Heart,
  Home,
  LogOut,
  MessageCircle,
  PlusSquare,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import React, { useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { setAuthUser } from "@/redux/authSlice";
import CreatePost from "./CreatePost";
import { setPosts, setSelectedPost } from "@/redux/postSlice";
import { clearLikeNotifications } from "@/redux/rtnSlice";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

const LeftSidebar = () => {
  const API_URL = import.meta.env.VITE_BACKEND_URL;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, suggestedUsers } = useSelector((store) => store.auth);
  const { posts } = useSelector((store) => store.post);
  const { likeNotification } = useSelector(
    (store) => store.realTimeNotification,
  );

  const [openCreate, setOpenCreate] = useState(false);
  const [openSearch, setOpenSearch] = useState(false);
  const [openSaved, setOpenSaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const logoutHandler = async () => {
    try {
      const API_URL = import.meta.env.VITE_BACKEND_URL;
      const res = await axios.get(`${API_URL}/api/v1/user/logout`, {
        withCredentials: true,
      });
      if (res.data.success) {
        dispatch(setAuthUser(null));
        dispatch(setSelectedPost(null));
        dispatch(setPosts([]));
        dispatch(clearLikeNotifications());
        navigate("/login");
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Logout failed");
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return suggestedUsers || [];
    return (suggestedUsers || []).filter(
      (u) =>
        u?.username?.toLowerCase().includes(q) ||
        u?.bio?.toLowerCase().includes(q),
    );
  }, [searchQuery, suggestedUsers]);

  const savedPosts = useMemo(() => {
    const bookmarkIds = Array.isArray(user?.bookmarks)
      ? user.bookmarks.map((b) => (typeof b === "object" ? b?._id : b))
      : [];
    return (posts || []).filter((p) => bookmarkIds.includes(p?._id));
  }, [posts, user?.bookmarks]);

  const sidebarHandler = (textType) => {
    if (textType === "Logout") {
      logoutHandler();
    } else if (textType === "Create") {
      setOpenCreate(true);
    } else if (textType === "Profile") {
      navigate(`/profile/${user?._id}`);
    } else if (textType === "Home") {
      navigate("/");
    } else if (textType === "Message") {
      navigate("/chat");
    } else if (textType === "Search") {
      setOpenSearch(true);
    } else if (textType === "Explore") {
      setOpenSaved(true);
    }
  };

  const sidebarItems = [
    { icon: <Home className="w-5 h-5" />, text: "Home" },
    { icon: <Search className="w-5 h-5" />, text: "Search" },
    { icon: <TrendingUp className="w-5 h-5" />, text: "Explore" },
    { icon: <MessageCircle className="w-5 h-5" />, text: "Message" },
    { icon: <Heart className="w-5 h-5" />, text: "Notifications" },
    { icon: <PlusSquare className="w-5 h-5" />, text: "Create" },
    {
      icon: (
        <Avatar className="w-6 h-6">
          <AvatarImage src={user?.profilePicture || undefined} alt="profile" />
          <AvatarFallback>
            {user?.username?.slice(0, 2).toUpperCase() || "CN"}
          </AvatarFallback>
        </Avatar>
      ),
      text: "Profile",
    },
    { icon: <LogOut className="w-5 h-5" />, text: "Logout" },
  ];

  const renderNotificationPopover = (isMobile = false) => (
    <Popover key={`notif-${isMobile ? "mobile" : "desktop"}`}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className={
            isMobile
              ? "flex flex-col items-center justify-center p-1.5 text-gray-800 relative cursor-pointer shrink-0"
              : "flex items-center gap-3 relative hover:bg-gray-100 cursor-pointer rounded-xl p-3 transition w-full text-left"
          }
        >
          <Heart className="w-5 h-5 shrink-0" />
          {!isMobile && (
            <span className="hidden lg:inline text-sm font-medium">
              Notifications
            </span>
          )}
          {likeNotification?.length > 0 && (
            <span
              className={
                isMobile
                  ? "bg-red-600 text-white text-[10px] font-bold rounded-full h-4 min-w-4 px-1 flex items-center justify-center absolute top-0.5 right-0"
                  : "bg-red-600 text-white text-[10px] font-bold rounded-full h-5 min-w-5 px-1 flex items-center justify-center absolute top-1.5 left-6"
              }
            >
              {likeNotification.length}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={isMobile ? "center" : "start"}
        side={isMobile ? "top" : "right"}
        className="w-80 z-50"
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm">Notifications</h3>
          {likeNotification?.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch(clearLikeNotifications())}
              className="text-xs text-blue-600 hover:underline cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>
        {likeNotification?.length === 0 ? (
          <p className="text-xs text-gray-500 py-2">No new notification</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {likeNotification.map((notification, idx) => (
              <div
                key={
                  notification.notifId ||
                  `${notification.userId}-${notification.postId || notification.type}-${idx}`
                }
                className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-gray-50"
              >
                <Avatar className="w-7 h-7">
                  <AvatarImage
                    src={notification.userDetails?.profilePicture || undefined}
                    alt="user"
                  />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <p className="text-xs leading-snug wrap-break-word">
                  <span className="font-bold">
                    {notification.userDetails?.username}
                  </span>{" "}
                  {notification.message || "liked your post"}
                </p>
              </div>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex fixed top-0 left-0 z-20 px-3 lg:px-4 border-r border-gray-200 bg-white w-[16%] h-screen flex-col justify-between">
        <div>
          <h1 className="my-6 px-3 font-bold text-xl tracking-tight">LOGO</h1>
          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              if (item.text === "Notifications") {
                return renderNotificationPopover(false);
              }

              return (
                <div
                  key={item.text}
                  onClick={() => sidebarHandler(item.text)}
                  className="flex items-center gap-3 hover:bg-gray-100 cursor-pointer rounded-xl p-3 transition"
                >
                  {item.icon}
                  <span className="hidden lg:inline text-sm font-medium">
                    {item.text}
                  </span>
                </div>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 flex items-center justify-around py-2 px-1">
        {sidebarItems
          .filter((i) =>
            [
              "Home",
              "Search",
              "Explore",
              "Create",
              "Message",
              "Notifications",
              "Profile",
            ].includes(i.text),
          )
          .map((item) => {
            if (item.text === "Notifications") {
              return renderNotificationPopover(true);
            }

            return (
              <button
                key={item.text}
                type="button"
                onClick={() => sidebarHandler(item.text)}
                className="flex flex-col items-center justify-center p-1.5 text-gray-800 shrink-0"
                aria-label={item.text}
              >
                {item.icon}
              </button>
            );
          })}
      </nav>

      {/* Search Modal */}
      <Dialog open={openSearch} onOpenChange={setOpenSearch}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Search Users</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username or bio..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto space-y-2 mt-2">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((u) => (
                <div
                  key={u._id}
                  onClick={() => {
                    setOpenSearch(false);
                    navigate(`/profile/${u._id}`);
                  }}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
                >
                  <Avatar className="w-9 h-9">
                    <AvatarImage
                      src={u?.profilePicture || undefined}
                      alt={u?.username}
                    />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {u?.username}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {u?.bio || "No bio"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">
                No matching users found
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Explore (Saved Posts) Modal */}
      <Dialog open={openSaved} onOpenChange={setOpenSaved}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Explore (Saved Posts)</DialogTitle>
          </DialogHeader>
          {savedPosts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[65vh] overflow-y-auto">
              {savedPosts.map((sp) => (
                <div
                  key={sp._id}
                  onClick={() => {
                    dispatch(setSelectedPost(sp));
                    setOpenSaved(false);
                    navigate(`/profile/${user?._id}`);
                  }}
                  className="aspect-square overflow-hidden rounded-md cursor-pointer bg-gray-100"
                >
                  <img
                    src={sp.image}
                    alt={sp.caption || "saved post"}
                    className="w-full h-full object-cover hover:scale-105 transition"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-6">
              No saved posts yet. Bookmark any post to see it here.
            </p>
          )}
        </DialogContent>
      </Dialog>

      <CreatePost open={openCreate} setOpen={setOpenCreate} />
    </>
  );
};

export default LeftSidebar;
