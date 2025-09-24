import React, { useState } from "react";
import { IoCloseCircleOutline } from "react-icons/io5";
import { MdClose } from "react-icons/md";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Link } from "react-router-dom";

function Search() {
  const { SuggestUser } = useSelector((store) => store.auth);
  const [text, setText] = useState("");
  const [removeId, setRemoveId] = useState([]);

  const clearText = () => {
    setText("");
  };
  const removeSearch = (id) => {
    setRemoveId((useId) => [...useId, id]);
  };
  const filterUsers = SuggestUser?.filter(
    (usr) =>
      usr.username.toLowerCase().includes(text.toLowerCase()) &&
      !removeId.includes(usr._id)
  );
  // const clearAll = () => {
  //   // remove all matched users when Clear All is clicked
  //   const allFilteredIds = SuggestUser
  //     .filter((usr) => usr.username.toLowerCase().includes(text.toLowerCase()))
  //     .map((usr) => usr._id);

  //   setRemoveId((prev) => [...prev, ...allFilteredIds]);
  // };

  return (
    <div className="h-full mx-auto max-w-md mt-4 ">
      <div className="font-bold text-xl">
        <h2>Search</h2>
      </div>
      <div className="my-5 relative">
        <input
          type="text"
          placeholder="Search..."
          name="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className=" w-sm p-2 rounded-md bg-gray-200"
        />
        {text && (
          <div
            onClick={clearText}
            className="absolute top-2.5 right-[8vw] cursor-pointer text-gray-500"
          >
            <IoCloseCircleOutline size={20} />
          </div>
        )}
      </div>
      <hr className="border border-gray-200" />
      <div className="flex justify-between my-2 p-4">
        <h3 className="font-bold">Recent</h3>
        <h3 className="text-blue-500 cursor-pointer hover:underline">
          clear All
        </h3>
      </div>

      <div className="space-y-3 px-4 ">
        {text ? (
          filterUsers.length > 0 ? (
            filterUsers.map((user) => (
              <div
                key={user._id}
                className="flex items-center gap-3 my-4 relative"
              >
                <Link to={`/profile/${user._id}`}>
                  <Avatar>
                    <AvatarImage src={user?.profilePicture} />
                    <AvatarFallback>
                      {user?.username?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  </Link>
                  <div>
                   <Link to={`/profile/${user._id}`}> <p className="font-medium">{user.username}</p></Link>
                    <p className="text-sm text-gray-500">{user?.bio}</p>
                  </div>
               
                <div className="absolute top-3 left-[25rem]">
                  <MdClose
                    className="cursor-pointer"
                    onClick={() => removeSearch(user._id)}
                    size={20}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500">No matching users found.</p>
          )
        ) : null}
      </div>
    </div>
  );
}

export default Search;
