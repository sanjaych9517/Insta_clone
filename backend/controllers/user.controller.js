import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";
import Post from "../models/post.model.js";
import { getReceiverSocketId, io } from "../socket/socket.js";

// const isProduction = process.env.NODE_ENV === "production";

// const getCookieOptions = (maxAge) => ({
//   httpOnly: true,
//   sameSite: isProduction ? "none" : "strict",
//   secure: isProduction,
//   maxAge,
// });

const isProduction = process.env.NODE_ENV === "production";

const getCookieOptions = (maxAge) => ({
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
  maxAge,
});

// *********************************** REGISTER ******************************************
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Something is missing, please check!",
        success: false,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedUsername = username.trim();

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(400).json({
        message: "This email already exists",
        success: false,
      });
    }

    const existingUsername = await User.findOne({ username: trimmedUsername });
    if (existingUsername) {
      return res.status(400).json({
        message: "This username is already taken",
        success: false,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: `Account created successfully ${trimmedUsername}`,
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// ******************************************** LOGIN ****************************************
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "Something went wrong, please check",
        success: false,
      });
    }

    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });
    if (!existingUser) {
      return res.status(401).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    const isPasswordMatch = await bcrypt.compare(
      password,
      existingUser.password,
    );
    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Incorrect email or password",
        success: false,
      });
    }

    const token = jwt.sign(
      { userId: existingUser._id },
      process.env.SECRET_KEY,
      { expiresIn: "7d" },
    );

    const postIds = Array.isArray(existingUser.posts) ? existingUser.posts : [];

    const populatedPost = (
      await Promise.all(
        postIds.map(async (postId) => {
          const post = await Post.findById(postId);
          if (post && post.author && post.author.equals(existingUser._id)) {
            return post;
          }
          return null;
        }),
      )
    ).filter(Boolean);

    const userData = {
      _id: existingUser._id,
      username: existingUser.username,
      email: existingUser.email,
      profilePicture: existingUser.profilePicture,
      bio: existingUser.bio,
      gender: existingUser.gender,
      followers: existingUser.followers,
      following: existingUser.following,
      bookmarks: existingUser.bookmarks,
      posts: populatedPost,
    };

    // return res
    //   .cookie("token", token, getCookieOptions(7 * 24 * 60 * 60 * 1000))
    //   .json({
    //     message: `Welcome back ${userData.username}`,
    //     success: true,
    //     user: userData,
    //   });

    return res
      .cookie("token", token, getCookieOptions(7 * 24 * 60 * 60 * 1000))
      .json({
        message: `Welcome back ${userData.username}`,
        success: true,
        token,
        user: userData,
      });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// *********************************** LOGOUT ************************************
export const logout = async (_, res) => {
  try {
    return res.cookie("token", "", getCookieOptions(0)).json({
      message: "User logged out successfully",
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// ************************************** GET PROFILE ****************************
export const getProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId)
      .select("-password")
      .populate({
        path: "posts",
        options: { sort: { createdAt: -1 } },
      })
      .populate("bookmarks");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    return res.status(200).json({
      user,
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// ************************************* EDIT PROFILE **************************************
export const editProfile = async (req, res) => {
  try {
    const userId = req.id;
    const { bio, gender } = req.body;
    const profilePicture = req.file;

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    if (profilePicture) {
      const fileUri = getDataUri(profilePicture);
      const cloudResponse = await cloudinary.uploader.upload(fileUri);
      user.profilePicture = cloudResponse.secure_url;
    }

    if (bio !== undefined) user.bio = bio;
    if (gender) user.gender = gender;

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      success: true,
      user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// **************************** SUGGESTED USERS ******************************************
export const getSuggestedUsers = async (req, res) => {
  try {
    const suggestedUsers = await User.find({ _id: { $ne: req.id } }).select(
      "-password",
    );
    return res.status(200).json({
      success: true,
      users: suggestedUsers,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// ***************************** FOLLOW & UNFOLLOW *******************************************
export const followOrUnfollow = async (req, res) => {
  try {
    const followKarneWala = req.id;
    const jiskkoFollowKrunga = req.params.id;

    if (followKarneWala === jiskkoFollowKrunga) {
      return res.status(400).json({
        message: "You can not follow/unfollow yourself",
        success: false,
      });
    }

    const user = await User.findById(followKarneWala).select(
      "username profilePicture following",
    );
    const targetUser =
      await User.findById(jiskkoFollowKrunga).select("_id followers");

    if (!user || !targetUser) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    const isFollowing = user.following.some(
      (id) => id.toString() === jiskkoFollowKrunga.toString(),
    );

    const targetSocketId = getReceiverSocketId(jiskkoFollowKrunga);

    if (isFollowing) {
      await Promise.all([
        User.updateOne(
          { _id: followKarneWala },
          { $pull: { following: jiskkoFollowKrunga } },
        ),
        User.updateOne(
          { _id: jiskkoFollowKrunga },
          { $pull: { followers: followKarneWala } },
        ),
      ]);

      if (targetSocketId) {
        io.to(targetSocketId).emit("followOrUnfollow", {
          type: "unfollow",
          followerId: followKarneWala,
          targetUserId: jiskkoFollowKrunga,
        });
        io.to(targetSocketId).emit("notification", {
          type: "unfollow",
          userId: followKarneWala,
          userDetails: {
            _id: user._id,
            username: user.username,
            profilePicture: user.profilePicture,
          },
          message: "unfollowed you",
        });
      }

      return res.status(200).json({
        type: "unfollow",
        targetUserId: jiskkoFollowKrunga,
        message: "Unfollowed successfully",
        success: true,
      });
    } else {
      await Promise.all([
        User.updateOne(
          { _id: followKarneWala },
          { $addToSet: { following: jiskkoFollowKrunga } },
        ),
        User.updateOne(
          { _id: jiskkoFollowKrunga },
          { $addToSet: { followers: followKarneWala } },
        ),
      ]);

      if (targetSocketId) {
        io.to(targetSocketId).emit("followOrUnfollow", {
          type: "follow",
          followerId: followKarneWala,
          targetUserId: jiskkoFollowKrunga,
        });
        io.to(targetSocketId).emit("notification", {
          type: "follow",
          userId: followKarneWala,
          userDetails: {
            _id: user._id,
            username: user.username,
            profilePicture: user.profilePicture,
          },
          message: "started following you",
        });
      }

      return res.status(200).json({
        type: "follow",
        targetUserId: jiskkoFollowKrunga,
        message: "Followed successfully",
        success: true,
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal server Error",
      success: false,
    });
  }
};
