import { Label } from "@radix-ui/react-label";
import React, { useEffect, useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import axios from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

function Signup() {
  const [input, setInput] = useState({
    username: "",
    email: "",
    password: "",
  });

  const {user}=useSelector(store =>store.auth);
  const [loader,setLoader]=useState(false);
  const nagavite=useNavigate();

  const changeEventHandler=(e)=>{
    setInput({...input,[e.target.name]:e.target.value})
  }

  const formSubmit=async(e)=>{
    e.preventDefault();
    // console.log(input);
    try {
        setLoader(true);
        const res= await axios.post('http://localhost:8080/autho/user/signup',input,{
            headers:{
                "Content-Type":"application/json"
            },
            withCredentials:true
        })
        if(res.data.success){
          nagavite("/login");
            toast.success(res.data.message);
            setInput({
                username:"",
                email:"",
                password:""
            })
        }
        
    } catch (error) {
        console.log("formSubmit Error",error);
        toast.error(error.response?.data?.message || "Signup failed");
    }finally{
        setLoader(false);
    }
}
useEffect(()=>{
  if(user){
    nagavite('/');
  }
})

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form onSubmit={formSubmit}
        className="w-full max-w-md bg-white rounded-lg shadow-xl flex flex-col gap-5 p-8"
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Instagram</h1>
          <p className="text-gray-500 text-sm">
            Sign up to see photos and videos from your friends.
          </p>
        </div>

        <div>
          <Label htmlFor="username" className="text-sm text-gray-700">
            Username
          </Label>
          <Input
            type="text"
            id="username"
            name="username"
            value={input.username}
            onChange={changeEventHandler}
            className="my-2"
          />
        </div>

        <div>
          <Label htmlFor="email" className="text-sm text-gray-700">
            Email
          </Label>
          <Input
            type="email"
            id="email"
            name="email"
            value={input.email}
            onChange={changeEventHandler}
            className="my-2"
          />
        </div>

        <div>
          <Label htmlFor="password" className="text-sm text-gray-700">
            Password
          </Label>
          <Input
            type="password"
            id="password"
            name="password"
            value={input.password}
            onChange={changeEventHandler}
            className="my-2"
          />
        </div>

        <Button type="submit" className="w-full mt-2" disabled={loader}>
          {loader ? (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="size-5 animate-spin" />
              Loading...
            </div>
          ) : (
            "Sign Up"
          )}
        </Button>

        <h3 className="text-center text-sm text-gray-600">
          Have an account?{" "}
          <span className="text-blue-500 cursor-pointer"><Link to={"/login"}>Log in </Link> </span>
        </h3>
      </form>
    </div>
  );
}

export default Signup;
