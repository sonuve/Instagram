import express from 'express';
import { isAuthenticated } from '../Middleware/isAuthenticated.js';
import {
  addComment,
  addPost,
  bookMark,
  deletepost,
  getAllPost,
  getcommentOfpost,
  getUserPost,
  Likes
} from '../Controllers/Post.controllers.js';
import upload from '../Middleware/Multer.js';

const router = express.Router();

// Add a new post with an image
router.post("/add", isAuthenticated, upload.single('image'), addPost);

// Get all posts
router.get("/all", isAuthenticated, getAllPost);

// Get current user's posts
router.get("/user", isAuthenticated, getUserPost);

// Like or unlike a post
router.post("/:id/like", isAuthenticated, Likes);

// Add a comment to a post
router.post("/:id/comment", isAuthenticated, addComment);

// Get all comments for a post
router.get("/:id/comments", isAuthenticated, getcommentOfpost);

// Delete a post
router.delete("/delete/:id", isAuthenticated, deletepost);

// Bookmark or unbookmark a post
router.get("/:id/bookmark", isAuthenticated, bookMark);

export default router;
