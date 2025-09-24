import express from "express";
import { isAuthenticated } from "../Middleware/isAuthenticated.js";
import { getMessage, getStreamToken, sendMessage } from "../Controllers/Message.controller.js";

const router = express.Router();
router.post("/sendMessage/:id", isAuthenticated, sendMessage);
router.get("/getMessage/:id", isAuthenticated, getMessage);
router.get('/token',isAuthenticated,getStreamToken);
export default router;
