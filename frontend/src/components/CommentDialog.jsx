import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { useDispatch, useSelector } from "react-redux";
import Comment from "./Comment";
import axios from "axios";
import { toast } from "sonner";
import { setPosts, setSelectedPost } from "@/redux/PostSlice";

const CommentDialog = ({ open, setOpen }) => {
  const [text, setText] = useState("");
  const { posts, selectedPost } = useSelector((store) => store.post);
  const [comment, setComment] = useState([]);
  const dispatch = useDispatch();
  const commentsContainerRef = useRef(null);

  useEffect(() => {
    if (selectedPost) {
      setComment(selectedPost.comments || []);
    }
  }, [selectedPost]);

  useEffect(() => {
    if (commentsContainerRef.current) {
      commentsContainerRef.current.scrollTop = 0;
    }
  }, [comment, open]);

  const changeEventHandler = (e) => {
    const inputText = e.target.value;
    setText(inputText.trim() ? inputText : "");
  };

  if (!selectedPost) return null;

  const commentHandler = async () => {
    try {
      const API_URL =
        import.meta.env.FRONTEND_CLIENT_URL || "http://localhost:8000";
      const res = await axios.post(
        `${API_URL}/api/v1/post/${selectedPost?._id}/comment`,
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
          p._id === selectedPost._id
            ? { ...p, comments: updatedCommentData }
            : p,
        );

        dispatch(setPosts(updatedPostData));
        dispatch(
          setSelectedPost({ ...selectedPost, comments: updatedCommentData }),
        );
        toast.success(res.data.message);
        setText("");
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Failed to post comment");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        onInteractOutside={() => setOpen(false)}
        className="max-w-4xl w-[95vw] p-0 overflow-hidden"
      >
        <DialogTitle className="sr-only">Comments</DialogTitle>
        <div className="flex flex-col md:flex-row max-h-[85vh]">
          <div className="w-full md:w-1/2 bg-black flex items-center justify-center">
            <img
              className="w-full h-60 md:h-full object-cover"
              src={selectedPost?.image}
              alt="post_img"
            />
          </div>

          <div className="w-full md:w-1/2 flex flex-col justify-between bg-white">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex gap-3 items-center">
                <Link to={`/profile/${selectedPost?.author?._id}`}>
                  <Avatar>
                    <AvatarImage
                      src={selectedPost?.author?.profilePicture || undefined}
                    />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                </Link>
                <Link
                  to={`/profile/${selectedPost?.author?._id}`}
                  className="font-semibold text-sm"
                >
                  {selectedPost?.author?.username}
                </Link>
              </div>
            </div>

            <div
              ref={commentsContainerRef}
              className="flex-1 overflow-y-auto max-h-64 md:max-h-96 p-4 space-y-3"
            >
              {comment?.map((item) => (
                <Comment key={item._id} comment={item} />
              ))}
            </div>

            <div className="p-3 border-t flex items-center gap-2">
              <input
                type="text"
                onChange={changeEventHandler}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && text.trim()) {
                    commentHandler();
                  }
                }}
                value={text}
                placeholder="Add a comment..."
                className="w-full outline-none border text-sm border-gray-300 px-3 py-2 rounded-md"
              />
              <Button
                type="button"
                disabled={!text.trim()}
                onClick={commentHandler}
                variant="outline"
              >
                Send
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CommentDialog;
