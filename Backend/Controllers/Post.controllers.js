import sharp from "sharp";
import cloudinary from "../Utile/Cloudniary.js";
import Post from "../Models/Post.Model.js";
import User from "../Models/User.Modles.js";
import Comment from "../Models/Comment.Model.js";
import { io, ReciverSoketId } from "../Soket/socket.io.js";

export const addPost = async (req, res) => {
  try {
    const { caption } = req.body;
    const authorId = req.id;
    const image = req.file;

    if (!image) {
      return res.status(400).json({
        message: "Image is required",
        success: false,
      });
    }

    // Resize and format image with sharp
    const resizedBuffer = await sharp(image.buffer)
      .resize({ width: 800, height: 800, fit: "inside" })
      .toFormat("jpeg", { quality: 80 })
      .toBuffer();

    // Convert buffer to Data URI
    const fileUrl = `data:image/jpeg;base64,${resizedBuffer.toString(
      "base64"
    )}`;

    // Upload to Cloudinary
    const imageUpload = await cloudinary.uploader.upload(fileUrl);

    // Create new post
    const post = await Post.create({
      caption,
      image: imageUpload.secure_url,
      author: authorId,
    });

    // Push post to user's posts array
    const user = await User.findById(authorId);
    if (user) {
      user.posts.push(post._id);
      await user.save();
    }

    // Populate author field (if needed)
    await post.populate({ path: "author", select: "-password" });

    return res.status(201).json({
      message: "New post added",
      success: true,
      post,
    });
  } catch (error) {
    console.error("Error in addPost:", error);
    return res.status(500).json({
      message: "Internal server problem",
      success: false,
    });
  }
};

export const getAllPost = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 }) // Ensure timestamps are enabled in schema
      .populate({
        path: "author",
        select: "username profilePicture", // fixed typo
      })
      .populate({
        path: "comments",
        options: { sort: { createdAt: -1 } }, // corrected sort for comments
        populate: {
          path: "author",
          select: "username profilePicture",
        },
      });

    return res.status(200).json({
      message: "Successfully retrieved all posts",
      success: true,
      posts,
    });
  } catch (error) {
    console.error("getAllPost Error:", error);
    return res.status(500).json({
      message: "Internal server problem",
      success: false,
    });
  }
};

export const getUserPost = async (req, res) => {
  try {
    const userId = req.id;
    const post = (await Post.find({ author: userId }))
      .sort({ createAt: -1 })
      .populate({
        path: "author",
        select: "username profilePicture",
      })
      .populate({
        path: "comments",
        options: { sort: { createdAt: -1 } }, // corrected sort for comments
        populate: {
          path: "author",
          select: "username profilePicture",
        },
      });

    return res.status(200).json({
      message: "Successfully retrieved all posts",
      success: true,
      post,
    });
  } catch (error) {
    console.log("getUserPost", error);
    return res.status(500).json({
      message: "internal server probleam",
      success: false,
    });
  }
};

export const Likes = async (req, res) => {
  try {
    const likerId = req.id;
    const postId = req.params.id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(400).json({
        message: "Post not found",
        success: false,
      });
    }

    const isAlreadyLiked = post.likes.includes(likerId);

    // console.log("Already liked?", isAlreadyLiked);
    // console.log("Liker ID:", likerId);
    // console.log("Post Likes:", post.likes);

    const user = await User.findById(likerId).select("username profilePicture");
    const postOwnerId = post.author.toString();

    if (isAlreadyLiked) {
      await post.updateOne({ $pull: { likes: likerId } });

      if (postOwnerId !== likerId) {
        const notification = {
          type: "dislike",
          userId: likerId,
          userDetail: user,
          message: "Your post was unliked",
        };
        const postOwnerSocketId = ReciverSoketId(postOwnerId);
        io.to(postOwnerSocketId).emit("notification", notification);
      }

      return res.status(200).json({
        message: "Post unliked",
        success: true,
      });
    } else {
      await post.updateOne({ $push: { likes: likerId } });

      if (postOwnerId !== likerId) {
        const notification = {
          type: "like",
          userId: likerId,
          userDetail: user,
          message: "Your post was liked",
        };
        const postOwnerSocketId = ReciverSoketId(postOwnerId);
        io.to(postOwnerSocketId).emit("notification",notification);
      }

      return res.status(200).json({
        message: "Post liked",
        success: true,
      });
    }
  } catch (error) {
    console.error("Error in Likes:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const commentId = req.id;
    const { text } = req.body;

    const post = await Post.findById(postId);

    if (!text) {
      return res.status(400).json({
        message: "required comment",
        success: false,
      });
    }

    const comment = await Comment.create({
      text,
      author: commentId,
      post: postId,
    });

    await comment.populate({
      path: "author",
      select: "username profilePicture",
    });

    post.comments.push(comment._id);
    await post.save();

    // const commentPopulate=await Comment.findById(comment._id)

    return res.status(200).json({
      message: "add comment",
      comment,
      success: true,
    });
  } catch (error) {
    console.log("Add message Error", error);
    return res.status(500).json({
      message: "Intrenal probleam",
      success: false,
    });
  }
};

export const getcommentOfpost = async (req, res) => {
  try {
    const postId = req.params.id;

    const comments = await Comment.find({ post: postId }).populate({
      path: "author",
      select: "username profilePicture",
    });

    return res.status(200).json({
      message: "Fetched all comments successfully",
      success: true,
      comments,
    });
  } catch (error) {
    console.error("Error in getcommentOfpost:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

export const deletepost = async (req, res) => {
  try {
    const authorId = req.id;
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    // Check if the logged-in user is the author of the post
    if (post.author.toString() !== authorId) {
      return res.status(403).json({
        message: "You are not the owner of this post",
        success: false,
      });
    }

    // Delete the post
    await Post.findByIdAndDelete(postId);

    // Remove post from user's post list
    let user = await User.findById(authorId);
    if (user) {
      user.posts = user.posts.filter((id) => id.toString() !== postId);
      await user.save();
    }

    // Delete all comments related to the post
    await Comment.deleteMany({ post: postId });

    return res.status(200).json({
      message: "Post deleted successfully",
      success: true,
    });
  } catch (error) {
    console.error("Delete Post Error:", error);
    return res.status(500).json({
      message: "Internal server problem",
      success: false,
    });
  }
};

export const bookMark = async (req, res) => {
  try {
    const postId = req.params.id;
    const authorId = req.id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        message: "Post not found",
        success: false,
      });
    }

    const user = await User.findById(authorId);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    const isAlreadySaved = user.bookmarks.includes(post._id);

    if (isAlreadySaved) {
      // Unsave
      user.bookmarks.pull(post._id);
      await user.save();

      return res.status(200).json({
        message: "Post unsaved",
        success: true,
      });
    } else {
      // Save
      user.bookmarks.push(post._id);
      await user.save();

      return res.status(200).json({
        message: "Post saved",
        success: true,
      });
    }
  } catch (error) {
    console.error("Error in bookMark:", error);
    return res.status(500).json({
      message: "Internal server problem",
      success: false,
    });
  }
};
