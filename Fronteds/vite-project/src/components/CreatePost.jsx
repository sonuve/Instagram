import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import readFileAsDataURL from "@/lib/utils";
import { Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { setPosts } from "./redux/post";

function CreatePost({ opens, setOpens }) {
  const { user } = useSelector((store) => store.auth);
  const { posts } = useSelector((store) => store.post);

  const imageRef = useRef();
  const [file, setFile] = useState("");
  const [caption, setCaption] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [loader, setLoader] = useState(false);

  const dispatch = useDispatch();

  const fileChangeHandler = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile(file);
      const dataURL = await readFileAsDataURL(file);
      setImagePreview(dataURL);
    }
  };

  const submitHandler = async () => {
    if (!caption.trim() && !imagePreview) {
      toast.error("Please add a caption or upload an image.");
      return;
    }

    try {
      setLoader(true);
      const formData = new FormData();
      formData.append("caption", caption);
      if (imagePreview) formData.append("image", file);

      const res = await axios.post(
        "http://localhost:8080/autho/post/add",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(setPosts([res.data.post, ...posts]));
        toast.success(res.data.message);
        setOpens(false);
        setCaption("");
        setImagePreview("");
        setFile("");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoader(false);
    }
  };

  return (
    <Dialog open={opens} onOpenChange={setOpens}>
      <DialogContent className="sm:max-w-[500px] space-y-4">
        <DialogHeader>
          <h2 className="text-lg font-semibold">Create a Post</h2>
        </DialogHeader>

        {/* User Info */}
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={user?.profilePicture} alt={user?.username} className="w-10 h-10 rounded-full" />
            <AvatarFallback>{user?.username?.[0] || "U"}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{user?.username}</span>
            <span className="text-sm text-gray-500">
              {user?.bio || "No bio yet"}
            </span>
          </div>
        </div>

        {/* Caption */}
        <Textarea
          placeholder="Write a caption..."
          className="border rounded-md"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        {/* Image Preview */}
        {imagePreview && (
          <div className="w-full h-[250px] rounded-md overflow-hidden border">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Image Upload */}
        <input
          ref={imageRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={fileChangeHandler}
        />
        <div className="flex justify-between gap-3">
          <Button
            variant="outline"
            onClick={() => imageRef.current.click()}
            className="flex-1"
          >
            Upload Image
          </Button>

          {/* Submit */}
          <Button
            onClick={submitHandler}
            disabled={loader}
            className="flex-1 bg-[#0095f6] hover:bg-[#0077cc] text-white"
          >
            {loader ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Posting...
              </>
            ) : (
              "Post"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default CreatePost;
