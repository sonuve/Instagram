import { Label } from "@radix-ui/react-label";
import React, { useEffect, useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import axios from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setAutho } from "./redux/authoSlice.js";

function Logins() {
  const [input, setInput] = useState({
    email: "",
    password: "",
  });
const {user} =useSelector(store=>store.auth);
  const [loader, setLoader] = useState(false);
  const navigate = useNavigate(); // ✅ fixed typo
  const dispatch=useDispatch();

  const changeEventHandler = (e) => {
    setInput({ ...input, [e.target.name]: e.target.value });
  };

  const formSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoader(true);
      const res = await axios.post(
        "http://localhost:8080/autho/user/login",
        input,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      if (res.data.success) {
        dispatch(setAutho(res.data.user));
        toast.success(res.data.message);
        setInput({ email: "", password: "" });
        navigate("/"); // ✅ fixed typo
      }
    } catch (error) {
      console.log("formSubmit Error", error);
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoader(false);
    }
  };

useEffect(()=>{
  if(user){
    navigate('/');
  }
})

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={formSubmit}
        className="w-full max-w-md bg-white rounded-lg shadow-xl flex flex-col gap-5 p-8"
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Instagram</h1>
          <p className="text-gray-500 text-sm">
            Log in to see photos and videos from your friends.
          </p>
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
            disabled={loader}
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
            disabled={loader}
          />
        </div>

        <Button type="submit" className="w-full mt-2" disabled={loader}>
          {loader ? (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="size-5 animate-spin" />
              Loading...
            </div>
          ) : (
            "Log in"
          )}
        </Button>

        <h3 className="text-center text-sm text-gray-600">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-blue-500 hover:underline">
            Sign up
          </Link>
        </h3>
      </form>
    </div>
  );
}

export default Logins;
