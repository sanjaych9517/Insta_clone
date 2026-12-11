import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { setAuthUser } from "@/redux/authSlice";

const API_URL = import.meta.env.VITE_BACKEND_URL;

const Login = () => {
  const [input, setInput] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const changeEventHandler = (e) => {
    setInput((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const loginHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const res = await axios.post(
        `${API_URL}/api/v1/user/login`,
        {
          email: input.email.trim(),
          password: input.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        },
      );
     
      if (res.data.success) {
        if (res.data.token) {
          localStorage.setItem("token", res.data.token);
          axios.defaults.headers.common["Authorization"] =
            `Bearer ${res.data.token}`;
        }
        dispatch(setAuthUser(res.data.user));
        toast.success(res.data.message);
        setInput({ email: "", password: "" });
        navigate("/");
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center px-4 py-8">
      <form
        onSubmit={loginHandler}
        className="w-full max-w-sm sm:max-w-md bg-white shadow-md sm:shadow-lg flex flex-col gap-4 sm:gap-5 p-6 sm:p-8 rounded-xl border border-gray-200"
      >
        <div className="text-center space-y-1 my-1">
          <h1 className="font-bold text-2xl sm:text-3xl tracking-tight">
            Logo
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Login to see photos &amp; videos from your friends
          </p>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label className="font-medium text-sm">Email</Label>
          <Input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={input.email}
            onChange={changeEventHandler}
            className="focus-visible:ring-transparent h-10"
            required
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label className="font-medium text-sm">Password</Label>
          <Input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={input.password}
            onChange={changeEventHandler}
            className="focus-visible:ring-transparent h-10"
            required
          />
        </div>

        {loading ? (
          <Button type="button" disabled className="w-full h-10 mt-1">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Please wait
          </Button>
        ) : (
          <Button
            type="submit"
            className="w-full h-10 mt-1 bg-[#0095F6] hover:bg-[#258bcf]"
          >
            Login
          </Button>
        )}

        <p className="text-center text-xs sm:text-sm text-gray-600 pt-1">
          Don&apos;t have an account?
          <Link
            to="/signup"
            className="text-[#0095F6] hover:underline font-semibold ml-1"
          >
            SignUp
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
