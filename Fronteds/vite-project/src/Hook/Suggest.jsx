import { setSuggestUser } from "@/components/redux/authoSlice";
import axios from "axios"
import { useEffect } from "react"
import { useDispatch } from "react-redux"
import { toast } from "sonner";

export const getAllSuggestUser=()=>{
    const dispatch=useDispatch();
    useEffect(()=>{
        const fetchSuggest=async()=>{
            try {
                const res=await axios.get('http://localhost:8080/autho/user/getSuggest',{
                    withCredentials:true
                });

                if(res.data.success){
                    dispatch(setSuggestUser(res.data.user));
                    toast.success(res.data.message);
                    

                }
                
            } catch (error) {
                console.log("Error in Suggest Hook",error);
                toast.error(error.response.data.message);
            }
        }
        fetchSuggest();
    },[])
}