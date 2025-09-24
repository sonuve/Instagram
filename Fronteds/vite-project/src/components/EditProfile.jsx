import React, { useRef, useState } from "react";
import LeftSide from "./LeftSide";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { SelectItem } from "@radix-ui/react-select";
import { Loader2 } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { setAutho } from "./redux/authoSlice";
import { toast } from "sonner";

function EditProfile() {
  const [loading, setLoading] = useState(false);
  const imageRef = useRef();
  const { user } = useSelector((store) => store.auth);
  const dispatch=useDispatch();
  const nagavite=useNavigate();

  const [input, setInput] = useState({
    profilePicture: user?.profilePicture,
    bio: user?.bio,
    gender: user?.gender,
  });

  const fileChangeHandler = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setInput({ ...input, profilePicture: file });
    }
  };

  const selectChangeHandler = (value) => {
    setInput({ ...input, gender: value });
  };

  const EditProfile = async () => {
    const formData = new FormData();
    formData.append("bio", input.bio);
    formData.append("gender", input.gender);
  
    // only append file if it is a File instance
    if (input.profilePicture instanceof File) {
      formData.append("profilePicture", input.profilePicture);
    }
  
    try {
      setLoading(true);
  
      const res = await axios.post(
        "http://localhost:8080/autho/user/profile/edit",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          },
          withCredentials: true,
        }
      );
  
      if (res.data.success) {
        const updateData = {
          ...user,
          bio: res.data.user?.bio,
          profilePicture: res.data.user?.profilePicture,
          gender: res.data.user?.gender,
        };
        dispatch(setAutho(updateData));
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log("Error updating profile:", error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <LeftSide />
      <div className="flex max-w-2xl mx-auto pl-20 ">
        <section className="flex flex-col w-full gap-10">
          <h1 className="font-bold text-xl">Edit Profile</h1>
          <div className="flex items-center justify-between bg-gray-300 rounded-xl p-8">
            <div className="flex items-center gap-4">
              <Avatar>
                <AvatarImage
                  src={user?.profilePicture}
                  alt="logo"
                  className="rounded-full object-cover"
                />
                <AvatarFallback>Ca</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-sm font-bold ">{user?.username}</h1>
                <span className="text-gray-600">
                  {user?.bio || "Bio here...."}
                </span>
              </div>
            </div>
            <input type="file" onChange={fileChangeHandler} ref={imageRef} className="hidden" />
            <Button
              onClick={() => imageRef.current.click()}
              className="bg-[#0095f6]"
            >
              change photo
            </Button>
          </div>
          <div>
            <h1 className="font-bold">Bio..</h1>
            <Textarea
              value={input.bio}
              onChange={(e) => setInput({ ...input, bio: e.target.value })}
              name="bio"
              className="focus-visible:ring-transparent"
            />
          </div>

          <div className="form-group">
            <h1 className="text-xl font-bold">Gender</h1>
            <Select value={input.gender} onValueChange={selectChangeHandler}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end">
            {loading ? (
              <Button type="submit" className="bg-[#0095f6] w-fit">
                <Loader2 className="w-6 h-6 animate-spin" />
                please wait...
              </Button>
            ) : (
              <Button onClick={EditProfile} className="bg-[#0095f6] w-fit">
                Submit
              </Button>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

export default EditProfile;
