import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Link } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import Commentss from "./Commentss";
import axios from "axios";
import { setPosts } from "./redux/post";

function CommentDialog({ open, setOpen }) {
  const [text,setText]=useState("");
  const {selectPost,posts}=useSelector(store=>store.post);
  const[comment,setComment]=useState([]);

  useEffect(()=>{
    if(selectPost){
      setComment(selectPost?.comments)
    }
  },[selectPost])

const dispatch=useDispatch();

  const textHandler=(e)=>{
    const textinput=e.target.value;
    if(textinput.trim()){
        setText(textinput);
    }else{
      setText("");
    }

  }

  const sendHandler = async () => {
    if (!text) return;

    try {
      const res = await axios.post(
        `http://localhost:8080/autho/post/${selectPost?._id}/comment`,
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
        toast.success(res.data.message);
        setText("");

        const updatedPosts = posts.map((p) =>
          p._id === selectPost._id ? { ...p, comments: updatedComment } : p
        );

        dispatch(setPosts(updatedPosts));
      }
    } catch (error) {
      console.error("error commentHandler", error);
      toast.error(error?.response?.data?.message || "Failed to comment");
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        onInteractOutside={() => setOpen(false)}
        className="rounded-md p-0 flex flex-col sm:flex-row max-w-[90vw] sm:max-w-4xl overflow-hidden"
      >
        {/* Image Section */}
        <div className="w-full sm:w-1/2">
          <img
            className="w-full h-full max-h-[400px] sm:max-h-none object-cover aspect-square sm:rounded-l-md"
            src={selectPost?.image}
            alt="Post"
          />
        </div>

        {/* Content Section */}
        <div className="w-full sm:w-1/2 flex flex-col p-4 relative">
          {/* Top Section: Avatar, Username, More Options */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage
                  src={selectPost?.profilePicture}
                  alt="User"
                />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                {/* <Link className="font-semibold text-sm">{selectPost.author?.username}</Link> */}
                {/* <span className="text-sm text-gray-500">{selectPost.author?.bio}</span> */}
              </div>
            </div>

            {/* More Options Icon */}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-100">
                  <MoreHorizontal className="w-5 h-5" />
                </Button>
              </DialogTrigger>

              <DialogContent className="w-[90vw] max-w-sm rounded-md p-4 flex flex-col gap-2">
                <Button
                  variant="ghost"
                  className="text-red-500 hover:bg-red-100 w-full justify-start"
                >
                  Unfollow
                </Button>
                <Button variant="ghost" className="hover:bg-gray-100 w-full justify-start">
                  Add to Favorite
                </Button>
                <Button variant="ghost" className="hover:bg-gray-100 w-full justify-start">
                  Delete
                </Button>
              </DialogContent>
            </Dialog>
          </div>

          <hr className="mb-3" />

          {/* Comment Section */}
          <div className="mb-4 overflow-y-auto pr-2 space-y-3 h-[300px] sm:h-[400px]">
            <p className="text-sm text-gray-700 leading-relaxed">
              {/* Comment section or other details... */}

              {
                comment.map((comment)=> <Commentss key={comment._id} comment={comment}/>)
              }
            </p>
          </div>

          {/* Comment Input */}
          <div className="flex items-center gap-2 border-t pt-3">
            <input
              type="text"
              placeholder="Add a comment..."
              className="flex-1 outline-none border border-gray-300 p-2 rounded-md text-sm"
              value={text}
              onChange={textHandler}
            />
            <Button disabled={!text.trim()} onClick={sendHandler} variant="outline">Send</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default CommentDialog;
