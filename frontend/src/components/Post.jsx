import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { Bookmark, MessageCircle, MoreHorizontal, Send } from "lucide-react";
import { Button } from "./ui/button";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import CommentDialog from "./CommentDialog";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import axios from "axios";
import { setPosts, setSelectedPost } from "@/redux/PostSlice";
import { setAuthUser } from "@/redux/authSlice";
import { Badge } from "./ui/badge";
import { Link } from "react-router-dom";

const Post = ({ post }) => {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const { user } = useSelector((store) => store.auth);
  const { posts, selectedPost } = useSelector((store) => store.post);
  const dispatch = useDispatch();

  const [liked, setLiked] = useState(
    Array.isArray(post?.likes) ? post.likes.includes(user?._id) : false,
  );
  const [postLike, setPostLike] = useState(
    Array.isArray(post?.likes) ? post.likes.length : 0,
  );
  const [comment, setComment] = useState(
    Array.isArray(post?.comments) ? post.comments : [],
  );

  useEffect(() => {
    setLiked(
      Array.isArray(post?.likes) ? post.likes.includes(user?._id) : false,
    );
    setPostLike(Array.isArray(post?.likes) ? post.likes.length : 0);
    setComment(Array.isArray(post?.comments) ? post.comments : []);
  }, [post, user?._id]);

  const isOwnPost = user?._id === post?.author?._id;
  const isFollowing = Array.isArray(user?.following)
    ? user.following.some(
        (id) => id?.toString() === post?.author?._id?.toString(),
      )
    : false;

  const isBookmarked = Array.isArray(user?.bookmarks)
    ? user.bookmarks.some((b) => {
        const bookmarkId = typeof b === "object" ? b?._id : b;
        return bookmarkId?.toString() === post?._id?.toString();
      })
    : false;

  const changeEventHandler = (e) => {
    const inputText = e.target.value;
    setText(inputText.trim() ? inputText : "");
  };

  const likeOrDislikeHandler = async () => {
    try {
      const action = liked ? "dislike" : "like";
      const API_URL =
        import.meta.env.FRONTEND_CLIENT_URL || "http://localhost:8000";
      const res = await axios.get(
        `${API_URL}/api/v1/post/${post._id}/${action}`,
        { withCredentials: true },
      );
      if (res.data.success) {
        const updatedLikes = liked ? postLike - 1 : postLike + 1;
        setPostLike(updatedLikes);
        setLiked(!liked);

        const updatedPostData = posts.map((p) =>
          p._id === post._id
            ? {
                ...p,
                likes: liked
                  ? (p.likes || []).filter((id) => id !== user._id)
                  : [...(p.likes || []), user._id],
              }
            : p,
        );
        dispatch(setPosts(updatedPostData));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };

  const commentHandler = async () => {
    try {
      const res = await axios.post(
        `http://localhost:8000/api/v1/post/${post?._id}/comment`,
        { text },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );
      if (res.data.success) {
        const updatedCommentData = [res.data.comment, ...comment];
        setComment(updatedCommentData);

        const updatedPostData = posts.map((p) =>
          p._id === post._id ? { ...p, comments: updatedCommentData } : p,
        );
        dispatch(setPosts(updatedPostData));

        if (selectedPost?._id === post._id) {
          dispatch(
            setSelectedPost({ ...selectedPost, comments: updatedCommentData }),
          );
        }
        toast.success(res.data.message);
        setText("");
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Failed to post comment");
    }
  };

  const deletePostHandler = async () => {
    try {
      const res = await axios.delete(
        `http://localhost:8000/api/v1/post/delete/${post?._id}`,
        { withCredentials: true },
      );
      if (res.data.success) {
        const updatedPostData = posts.filter(
          (postItem) => postItem?._id !== post?._id,
        );
        dispatch(setPosts(updatedPostData));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Failed to delete post");
    }
  };

  const followOrUnfollowHandler = async () => {
    const targetUserId = post?.author?._id;
    if (!targetUserId || !user || isOwnPost || followLoading) return;

    try {
      setFollowLoading(true);
      const res = await axios.post(
        `http://localhost:8000/api/v1/user/followorunfollow/${targetUserId}`,
        {},
        { withCredentials: true },
      );
      if (res.data?.success) {
        const currentFollowing = Array.isArray(user.following)
          ? user.following
          : [];
        const updatedFollowing = isFollowing
          ? currentFollowing.filter(
              (id) => id?.toString() !== targetUserId?.toString(),
            )
          : [...currentFollowing, targetUserId];

        dispatch(setAuthUser({ ...user, following: updatedFollowing }));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Action failed");
    } finally {
      setFollowLoading(false);
    }
  };

  const bookmarkHandler = async () => {
    try {
      const res = await axios.get(
        `http://localhost:8000/api/v1/post/${post?._id}/bookmark`,
        { withCredentials: true },
      );
      if (res.data.success && user) {
        const currentBookmarks = Array.isArray(user.bookmarks)
          ? user.bookmarks
          : [];
        const updatedBookmarks =
          res.data.type === "saved"
            ? [...currentBookmarks, post._id]
            : currentBookmarks.filter((b) => {
                const bookmarkId = typeof b === "object" ? b?._id : b;
                return bookmarkId?.toString() !== post._id?.toString();
              });
        dispatch(setAuthUser({ ...user, bookmarks: updatedBookmarks }));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Bookmark failed");
    }
  };

  return (
    <div className="w-full max-w-md mx-auto border-b border-gray-200 pb-5">
      <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <Link to={`/profile/${post.author?._id}`}>
            <Avatar>
              <AvatarImage
                src={post.author?.profilePicture || undefined}
                alt={post.author?.username || "author"}
              />
              <AvatarFallback>
                {post.author?.username?.slice(0, 2).toUpperCase() || "CN"}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to={`/profile/${post.author?._id}`}
              className="font-semibold text-sm"
            >
              {post.author?.username}
            </Link>
            {isOwnPost && <Badge variant="secondary">Author</Badge>}
          </div>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <MoreHorizontal className="cursor-pointer" />
          </DialogTrigger>
          <DialogContent className="flex flex-col items-center text-sm text-center max-w-xs">
            {!isOwnPost && (
              <Button
                type="button"
                disabled={followLoading}
                onClick={followOrUnfollowHandler}
                variant="ghost"
                className={`cursor-pointer w-full font-bold ${
                  isFollowing ? "text-[#ED4956]" : "text-[#0095F6]"
                }`}
              >
                {isFollowing ? "Unfollow" : "Follow"}
              </Button>
            )}
            {user && isOwnPost && (
              <Button
                type="button"
                onClick={deletePostHandler}
                variant="ghost"
                className="cursor-pointer w-full text-[#ED4956] font-bold"
              >
                Delete
              </Button>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <img
        className="rounded-md w-full aspect-square object-cover my-2"
        src={post.image}
        alt="post_img"
      />

      <div className="flex justify-between items-center my-2">
        <div className="flex items-center gap-3">
          {liked ? (
            <FaHeart
              onClick={likeOrDislikeHandler}
              size="22px"
              className="cursor-pointer text-red-600"
            />
          ) : (
            <FaRegHeart
              onClick={likeOrDislikeHandler}
              className="cursor-pointer hover:text-gray-600"
              size="22px"
            />
          )}

          <MessageCircle
            onClick={() => {
              dispatch(setSelectedPost(post));
              setOpen(true);
            }}
            className="cursor-pointer hover:text-gray-600"
          />
          <Send className="cursor-pointer hover:text-gray-600" />
        </div>

        <Bookmark
          onClick={bookmarkHandler}
          className={`cursor-pointer hover:text-gray-600 ${
            isBookmarked ? "fill-black text-black" : ""
          }`}
        />
      </div>

      <span className="font-semibold text-sm block mb-1">{postLike} likes</span>

      <p className="text-sm">
        <span className="font-semibold mr-2">{post.author?.username}</span>
        {post.caption}
      </p>

      {comment?.length > 0 && (
        <button
          type="button"
          onClick={() => {
            dispatch(setSelectedPost(post));
            setOpen(true);
          }}
          className="cursor-pointer text-gray-500 text-sm mt-1 block"
        >
          View all {comment.length} comments
        </button>
      )}

      <CommentDialog open={open} setOpen={setOpen} />

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
        <input
          type="text"
          placeholder="Add a comment..."
          value={text}
          className="outline-none text-sm w-full pr-2"
          onChange={changeEventHandler}
          onKeyDown={(e) => {
            if (e.key === "Enter" && text.trim()) {
              commentHandler();
            }
          }}
        />
        {text.trim() && (
          <button
            type="button"
            onClick={commentHandler}
            className="text-[#3BADF8] font-semibold text-sm cursor-pointer shrink-0"
          >
            Post
          </button>
        )}
      </div>
    </div>
  );
};

export default Post;
