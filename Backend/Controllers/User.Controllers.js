import bcrypt from 'bcrypt';
import User from "../Models/User.Modles.js";
import { getToken } from '../Utile/GetToken.js';
import cloudinary from '../Utile/Cloudniary.js';
import { getDataUri } from '../Utile/DataUri.js';
import Post from '../Models/Post.Model.js';
import { io, ReciverSoketId } from '../Soket/socket.io.js';
import { upsertStreamUser } from '../Stream.js';


export const signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "Email is already in use",
        success: false,
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
        success: false,
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    // Generate token and send response
    // getToken(newUser._id, res);
    return res.status(201).json({
      _id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      message:"Account create successfully",
      success: true,
    });
    
  } catch (error) {
    console.error("Error in Signup:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};



export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "Invalid email",
        success: false,
      });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Invalid password",
        success: false,
      });
    }

    // Populate posts
    const populatedPosts = await Promise.all(
      user.posts.map(async (postId) => {
        const post = await Post.findById(postId);
        return post && post.author.equals(user._id) ? post : null;
      })
    );

    // Filter out nulls
    const userPosts = populatedPosts.filter((post) => post !== null);

    // Build user info to send
    const userInfo = {
      _id: user._id,
      username: user.username,
      email: user.email,
      profilePicture: user.profilePicture,
      bio: user.bio,
      followers: user.followers,
      following: user.following,
      posts: userPosts, // now using populated posts
    };

    // Set token in cookie (assuming getToken sets JWT in cookie)
    getToken(user._id, res);

    //send the data in upsertStreamUser
    try {
      await upsertStreamUser({
        id:user._id.toString(),
        name:user.username,
        image:user.profilePicture
      });
      console.log(`stream user create for ${user.username}`);
    } catch (error) {
      console.log("error create stream user",error);
    }

    // Send response
    return res.status(200).json({
      message: `Welcome back ${user.username}`,
      success: true,
      user: userInfo,
    });

  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      message: "Internal server problem",
      success: false,
    });
  }
};



export const logout=(req,res)=>{
    try {
        res.cookie("jwt","",{maxAge:0});
        return res.status(201).json({
            message:"Logout Account",
            success:true
        })
    } catch (error) {
        console.log("Logout Error",error);
        return res.status(400).json({
            message:"Internal server probleam",
            success:false
        })
    }
}

export const getprofile = async (req, res) => {
  try {
    const userId = req.params.id; // ✅ Fix: use params.id, not req.userId

    let user = await User.findById(userId)
      .populate({ path: 'posts', options: { sort: { createdAt: -1 } } }) // ✅ Sort correctly
      .populate('bookmarks');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      user,
      success: true
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false
    });
  }
};



export const updateProfile = async (req, res) => {
  try {
      const userId = req.id
      const { bio, gender } = req.body;
      const profilePicture = req.file;
      let cloudResponse

      if (profilePicture) {
          const fileUri = getDataUri(profilePicture)
          cloudResponse = await cloudinary.uploader.upload(fileUri);
      }
      const user = await User.findById(userId);
      if (!user) {
          return res.status(404).json({
              message: "User Not Found",
              success: false
          })
      }
      //update the Details
      if (bio) user.bio = bio;
      if (gender) user.gender = gender;
      if (profilePicture) user.profilePicture = cloudResponse.secure_url;
      await user.save();

      try {
        await upsertStreamUser({
          id: user._id.toString(),
          name: user.username,
          image: user.profilePicture,
        });
      } catch (error) {
        console.log("Error updating Stream user:", error);
      }

      return res.status(200).json({
          message: "profile is update",
          success: true,
          user
      })


  } catch (err) {
      console.log(err)
  }
};

export const suggestion=async(req,res)=>{
  try {
    const onlineUser=req.id;
    const user=await User.find({_id:{$ne:onlineUser}}).select('-password');
    
    return res .status(201).json({
      message:"Suggest user come",
      success:true,
      user

    })
  } catch (error) {
    console.log("Error in suggestion",error);
    return res.status(400).json({
      message:"Internal server probleam",
      success:false
    })
  }
}


export const FollowandUnfollow = async (req, res) => {
  try {
    const currentUserId = req.id;
    const targetUserId = req.params.id;

    if (currentUserId === targetUserId) {
      return res.status(400).json({
        message: "You can't follow yourself",
        success: false,
      });
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    // ✅ Use fresh MongoDB query to determine follow status
    const isFollowing = await User.exists({
      _id: currentUserId,
      following: targetUserId,
    });

    if (isFollowing) {
      // Unfollow
      await Promise.all([
        User.updateOne({ _id: currentUserId }, { $pull: { following: targetUserId } }),
        User.updateOne({ _id: targetUserId }, { $pull: { followers: currentUserId } }),
      ]);

      const receiverSocketId = ReciverSoketId(targetUserId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("sendFollowNotifa", {
          type: "unfollow",
          fromUserId: currentUser._id,
          message: `${currentUser.username} unfollowed you.`,
        });
      }

      return res.status(200).json({
        message: "Unfollowed successfully",
        success: true,
      });
    } else {
      // Follow
      await Promise.all([
        User.updateOne({ _id: currentUserId }, { $push: { following: targetUserId } }),
        User.updateOne({ _id: targetUserId }, { $push: { followers: currentUserId } }),
      ]);

      const receiverSocketId = ReciverSoketId(targetUserId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("sendFollowNotifa", {
          type: "follow",
          fromUserId: currentUser._id,
          fromUsername: currentUser.username,
          profilePicture: currentUser.profilePicture,
          message: `${currentUser.username} started following you.`,
        });
      }

      return res.status(200).json({
        message: "Followed successfully",
        success: true,
      });
    }
  } catch (error) {
    console.error("Error in FollowAndUnfollow:", error);
    return res.status(500).json({
      message: "Internal server problem",
      success: false,
    });
  }
};

