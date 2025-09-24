import axios from 'axios';
import React, { useEffect, useState } from 'react'

function Reels() {
    const [video,setVideo]=useState(null);
    useEffect(()=>{
        const fetchData=async()=>{
            try {
                const res=await axios.get("/api/instagram/reels",{
                    headers: {
                        'x-rapidapi-key': '7813aa0a9dmsh538e53b76309a55p1a58fajsn755f6cf9d5da',
                        'x-rapidapi-host': 'instagram120.p.rapidapi.com',
                        'Content-Type': 'application/json'
                    }
                });
                setVideo(res.data.content);
            } catch (error) {
                console.log("Error in Api fetch");
            }
        }
        fetchData();
    },[]);
  return (
    <div className='max-w-md mx-auto p-4'>
       <div>
        <video src="/api/instagram/reels">

        </video>
       </div>
    </div>
  )
}

export default Reels