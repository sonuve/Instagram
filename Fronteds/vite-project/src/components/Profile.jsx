import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import LeftSide from "./LeftSide";
import { Button } from "./ui/button";
import { Heart, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useUserProfile } from "@/Hook/getUserProfile";
import { setFollowAndUnfollow } from "./redux/authoSlice";

function Profile() {
  const [activePost, setActivePost] = useState("posts");
  const { userProfile, user } = useSelector((store) => store.auth);
  const { id: userId } = useParams();
  const dispatch = useDispatch();

  useUserProfile(userId);

  const isLoggingUser = user?._id === userProfile?._id;
  const isFollowing = user?.following?.includes(userProfile?._id);

  const displayPosts =
    activePost === "posts" ? userProfile?.posts || [] : userProfile?.bookmarks || [];

  const handleFollowToggle = async () => {
    try {
      const res = await axios.post(
        `http://localhost:8080/autho/user/followorunfollow/${userProfile._id}`,
        {},
        { withCredentials: true }
      );
      
      if (res.data.success) {
        dispatch(setFollowAndUnfollow(userProfile._id));
        // Show the correct message based on the current follow state
        toast.success(isFollowing ? "Unfollowed successfully" : "Followed successfully");
      }
    } catch (error) {
      console.error("Error in follow/unfollow", error);
      toast.error(error?.response?.data?.message || "Failed to follow/unfollow.");
    }
  };

  return (
    <>
      <LeftSide />
      <div className="flex max-w-5xl justify-center mx-auto pl-10 my-12">
        <div className="flex flex-col gap-20 pl-8">
          <div className="grid grid-cols-2">
            <section className="flex items-center justify-center">
              <Avatar className="h-32 w-32">
                <AvatarImage
                  src={userProfile?.profilePicture}
                  alt="logo"
                  className="rounded-full h-30 w-30"
                />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            </section>

            <section>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-semibold">{userProfile?.username}</span>

                  {isLoggingUser ? (
                    <>
                      <Link to={`/edit/profile`}>
                        <Button className="hover:bg-gray-300 h-8" variant="secondary">
                          Edit profile
                        </Button>
                      </Link>
                      <Button className="hover:bg-gray-300 h-8" variant="secondary">
                        View archive
                      </Button>
                      <Button className="hover:bg-gray-300 h-8" variant="secondary">
                        Ad tools
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        onClick={handleFollowToggle}
                        className={`h-8 ml-3 ${
                          isFollowing ? "bg-gray-200" : "bg-[#0095f6] text-white"
                        }`}
                        variant={isFollowing ? "secondary" : "default"}
                      >
                        {isFollowing ? "Unfollow" : "Follow"}
                      </Button>
                      {isFollowing && (
                        <Button className="h-8 ml-3" variant="secondary">
                          <Link to={"/chat"}>
                          Message
                          </Link>
                         
                        </Button>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between my-2">
                  <p>
                    {userProfile?.posts?.length || 0}
                    <span className="text-gray-400 p-2">posts</span>
                  </p>
                  <p>
                    {userProfile?.followers?.length || 0}
                    <span className="text-gray-400 p-2">followers</span>
                  </p>
                  <p>
                    {userProfile?.following?.length || 0}
                    <span className="text-gray-400 p-2">following</span>
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="font-semibold">{userProfile?.bio || "bio here..."}</span>
                  <span className="text-sm text-gray-500">Check out my profile</span>
                </div>
              </div>
            </section>
          </div>

          {/* Post/Bookmark Tabs */}
          <div className="border-t border-t-gray-300">
            <div className="flex items-center justify-around my-4">
              {["posts", "saved"].map((tab) => (
                <span
                  key={tab}
                  className={`cursor-pointer capitalize ${
                    activePost === tab ? "font-bold" : ""
                  }`}
                  onClick={() => setActivePost(tab)}
                >
                  {tab}
                </span>
              ))}
              <span className="cursor-pointer">Reels</span>
              <span className="cursor-pointer">Tags</span>
            </div>

            <div className="grid grid-cols-3 gap-2 mx-2">
              {displayPosts.map((post) => (
                <div key={post._id} className="relative group cursor-pointer">
                  <img
                  loading="lazy"
                    src={post.image}
                    alt="post"
                    className="rounded-sm aspect-square object-cover my-2"
                  />
                  <div className="absolute inset-0 flex items-center justify-center  bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <div className="flex items-center text-white space-x-5">
                      <button className="flex items-center gap-2">
                        <Heart size={20} />
                        <span>{post.likes.length}</span>
                      </button>
                      <button className="flex items-center gap-2">
                        <MessageCircle size={20} />
                        <span>{post.comments.length}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {displayPosts.length === 0 && (
                <p className="text-gray-400 col-span-3 text-center">No posts to show.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Profile;