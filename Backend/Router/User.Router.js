import express from 'express';
import { FollowandUnfollow, getprofile, login, logout, signup, suggestion, updateProfile } from '../Controllers/User.Controllers.js';
import { isAuthenticated } from '../Middleware/isAuthenticated.js';
import upload from '../Middleware/Multer.js';

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/logout", logout);
router.get("/:id/profile",isAuthenticated,getprofile);
router.post("/profile/edit", isAuthenticated, upload.single("profilePicture"), updateProfile);
router.get("/getSuggest",isAuthenticated,suggestion);
router.post("/followorunfollow/:id",isAuthenticated,FollowandUnfollow);
router.get('/me',isAuthenticated,(req,res)=>{
    res.status(200).json({success:true, user:req.id})
})
export default router;
