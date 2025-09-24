import React from "react";
import LeftSide from "./LeftSide";
import Feed from "./Feed";
import RightSide from "./RightSide";
import { getAllPost } from "@/Hook/getAllPost";
import { getAllSuggestUser } from "@/Hook/Suggest";

function Home() {
  getAllPost();
  getAllSuggestUser();
  return (
    <>
      <LeftSide />
        
      <div className="flex">
        <div className="flex-grow">
          <Feed />
        </div>
        <RightSide />
      </div>
    </>
  );
}

export default Home;
