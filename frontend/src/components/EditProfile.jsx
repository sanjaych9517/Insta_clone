import React, { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { setAuthUser } from "@/redux/authSlice";
import { toast } from "sonner";

const EditProfile = () => {
  const imageRef = useRef(null);
  const { user } = useSelector((store) => store.auth);
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(user?.profilePicture ?? "");
  const [input, setInput] = useState({
    profilePhoto: null,
    bio: user?.bio ?? "",
    gender: user?.gender ?? "",
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const fileChangeHandler = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
      setInput((prev) => ({ ...prev, profilePhoto: file }));
      setPreviewUrl(URL.createObjectURL(file));
    }
    e.target.value = "";
  };

  const selectChangeHandler = (value) => {
    setInput((prev) => ({ ...prev, gender: value }));
  };

  const editProfileHandler = async () => {
    const formData = new FormData();
    formData.append("bio", input.bio);
    formData.append("gender", input.gender);
    if (input.profilePhoto instanceof File) {
      formData.append("profilePhoto", input.profilePhoto);
    }

    try {
      setLoading(true);
      const API_URL =
        import.meta.env.FRONTEND_CLIENT_URL || "http://localhost:8000";
      const res = await axios.post(
        `${API_URL}/api/v1/user/profile/edit`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        },
      );

      if (res.data?.success) {
        const updatedUser = res.data.user ?? {};
        dispatch(
          setAuthUser({
            ...user,
            bio: updatedUser.bio ?? input.bio,
            profilePicture: updatedUser.profilePicture ?? user?.profilePicture,
            gender: updatedUser.gender ?? input.gender,
          }),
        );
        toast.success(res.data.message || "Profile updated successfully");
        navigate(`/profile/${user?._id}`);
      }
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update profile",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex max-w-2xl mx-auto px-4 sm:px-6">
      <section className="flex flex-col gap-6 w-full my-6 sm:my-8">
        <h1 className="font-bold text-xl">Edit Profile</h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-100 rounded-xl p-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar>
              <AvatarImage src={previewUrl || undefined} alt="profile_image" />
              <AvatarFallback>
                {user?.username?.slice(0, 2).toUpperCase() || "CN"}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <h2 className="font-semibold text-sm truncate">
                {user?.username}
              </h2>
              <span className="text-gray-600 text-xs sm:text-sm truncate block">
                {input.bio || "Bio here..."}
              </span>
            </div>
          </div>

          <input
            onChange={fileChangeHandler}
            ref={imageRef}
            type="file"
            accept="image/*"
            className="hidden"
          />
          <Button
            type="button"
            onClick={() => imageRef.current?.click()}
            className="bg-[#0095F6] h-8 hover:bg-[#318bc7] w-fit"
          >
            Change Photo
          </Button>
        </div>

        <div>
          <h2 className="font-bold text-base mb-2">Bio</h2>
          <Textarea
            value={input.bio}
            onChange={(e) =>
              setInput((prev) => ({ ...prev, bio: e.target.value }))
            }
            name="bio"
            className="focus-visible:ring-transparent"
          />
        </div>

        <div>
          <h2 className="font-bold text-base mb-2">Gender</h2>
          <Select
            value={input.gender ?? ""}
            onValueChange={selectChangeHandler}
          >
            <SelectTrigger className="w-full max-w-48">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end">
          {loading ? (
            <Button disabled className="bg-[#0095F6] w-fit">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Please wait
            </Button>
          ) : (
            <Button
              type="button"
              onClick={editProfileHandler}
              className="bg-[#0095F6] w-fit hover:bg-[#2a8ccd]"
            >
              Submit
            </Button>
          )}
        </div>
      </section>
    </div>
  );
};

export default EditProfile;
