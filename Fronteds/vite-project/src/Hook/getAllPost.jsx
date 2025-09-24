import { setPosts } from "@/components/redux/post";
import axios from "axios"
import { useEffect } from "react"
import { useDispatch } from "react-redux"
import { toast } from "sonner"


export const getAllPost=()=>{
    const dispatch=useDispatch();
    useEffect(()=>{
        const fetchData=async()=>{
            try {
                const res=await axios.get('http://localhost:8080/autho/post/all',{withCredentials:true});
                if(res.data.success){
                    dispatch(setPosts(res.data.posts));
                   
                }
            } catch (error) {
                console.log("getAllPost Hook ",error);
                toast.error(error.response.data.message);
            }
        }
        fetchData();
    },[])
}