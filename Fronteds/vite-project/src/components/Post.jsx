import React, { useState } from "react";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal } from "lucide-react";
import { Button } from "./ui/button";
import { CiHeart, CiBookmark } from "react-icons/ci";
import { TbMessageCircle } from "react-icons/tb";
import { FiSend } from "react-icons/fi";
import CommentDialog from "./CommentDialog";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import axios from "axios";
import { setPosts, setSelectPost } from "./redux/post";
import { FaHeart } from "react-icons/fa";


function Post({ post }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const { user,SuggestUser } = useSelector((store) => store.auth);
  const { posts } = useSelector((store) => store.post);
  const dispatch = useDispatch();

  const [liked, setLiked] = useState(post.likes?.includes(user?._id));
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [comment, setComment] = useState(post.comments || []);

 

  const commentHandler = async () => {
    if (!text) return;

    try {
      const res = await axios.post(
        `http://localhost:8080/autho/post/${post._id}/comment`,
        { text },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        const updatedComment = [...comment, res.data.comment];
        setComment(updatedComment);
        setText("");

        const updatedPosts = posts.map((p) =>
          p._id === post._id ? { ...p, comments: updatedComment } : p
        );

        dispatch(setPosts(updatedPosts));
      }
    } catch (error) {
      console.error("error commentHandler", error);
      toast.error(error?.response?.data?.message || "Failed to comment");
    }
  };

  const handleLike = async () => {
    try {
      const res = await axios.post(
        `http://localhost:8080/autho/post/${post._id}/like`,
        {},
        { withCredentials: true }
      );

      if (res.data.success) {
        const newLikesCount = liked ? likesCount - 1 : likesCount + 1;
        setLikesCount(newLikesCount);
        setLiked(!liked);

        const updatedPosts = posts.map((p) =>
          p._id === post._id
            ? {
                ...p,
                likes: liked
                  ? p.likes.filter((id) => id !== user._id)
                  : [...p.likes, user._id],
              }
            : p
        );

        dispatch(setPosts(updatedPosts));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error("Post Like Error:", error);
      toast.error(error?.response?.data?.message || "Failed to like post");
    }
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
  };

  const handleDelete = async () => {
    try {
      const res = await axios.delete(
        `http://localhost:8080/autho/post/delete/${post._id}`,
        { withCredentials: true }
      );

      if (res.data.success) {
        const updatedPosts = posts.filter((p) => p._id !== post._id);
        dispatch(setPosts(updatedPosts));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error("Post Delete Error:", error);
      toast.error(error?.response?.data?.message || "Failed to delete post");
    }
  };

  //Post save

  const PostSaveHandler = async () => {
    try {
      const res = await axios.get(
        `http://localhost:8080/autho/post/${post._id}/bookmark`,
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success(res.data.message);
        // Optionally update post state (e.g., isBookmarked)
      }
    } catch (error) {
      console.error("Error in PostSaveHandler:", error);
      toast.error(error?.response?.data?.message || "Failed to save post");
    }
  };


 

  return (
    <div className="w-full max-w-md mx-auto px-2 sm:px-6 md:px-8">
      {/* Post Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={post.author?.profilePicture} alt="User" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <h1 className="font-semibold text-sm sm:text-base">
            {post.author?.username}
          </h1>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <MoreHorizontal className="cursor-pointer" size={24} />
          </DialogTrigger>

          <DialogContent className="w-[90vw] max-w-sm rounded-md p-4">
            {post.author?._id !== user?._id && (
              <Button
                variant="ghost"
                className="text-red-500 hover:bg-red-100 w-full"
              >
                Unfollow
              </Button>
            )}

            <Button variant="ghost" className="hover:bg-gray-100 w-full">
              Add to Favorite
            </Button>
            {user?._id === post.author?._id && (
              <Button
                onClick={handleDelete}
                variant="ghost"
                className="hover:bg-gray-100 w-full"
              >
                Delete
              </Button>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Post Image */}
      <img
        className="w-full rounded-md object-cover aspect-[4/5] sm:aspect-square"
        src={post?.image}
        alt="Post"
      />

      {/* Post Actions */}
      <div className="mt-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-4">
            {liked ? (
              <FaHeart
                onClick={handleLike}
                className="w-7 h-7 cursor-pointer text-red-600"
              />
            ) : (
              <CiHeart
                onClick={handleLike}
                className="w-7 h-7 cursor-pointer"
              />
            )}
            <TbMessageCircle
              onClick={() => {
                dispatch(setSelectPost(post));
                setOpen(true);
              }}
              className="w-7 h-7 cursor-pointer"
            />
            <FiSend className="w-6 h-6 cursor-pointer" />
          </div>
          <CiBookmark
            onClick={PostSaveHandler}
            className="w-7 h-7 cursor-pointer"
          />
        </div>
      </div>

      <h2 className="font-md block mb-2">{likesCount} Like</h2>
      <p>
        <span className="font-medium mr-2">{post.author?.username}</span>
        <span className="text-gray-400 font-md">{post.caption}</span>
      </p>

      <p
        onClick={() => {
          dispatch(setSelectPost(post));
          setOpen(true);
        }}
        className="font-sm text-gray-400 mt-2 cursor-pointer"
      >
        View all {comment?.length || 0} comments
      </p>

      <CommentDialog open={open} setOpen={setOpen} />

      {/* Add Comment Input */}
      <div className="shadow-sm bg-white flex items-center justify-between p-2 my-2">
        <input
          type="text"
          placeholder="Add a comment"
          className="focus-within:ring-transparent border-none outline-none w-full text-sm"
          value={text}
          onChange={handleTextChange}
        />
        {text.trim() && (
          <span
            onClick={commentHandler}
            className="text-[#3badf8] cursor-pointer"
          >
            Post
          </span>
        )}
      </div>
    </div>
  );
}

export default Post;
