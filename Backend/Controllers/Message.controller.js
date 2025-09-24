import Conversation from "../Models/Conversition.Model.js";
import Message from "../Models/Message.Model.js";
import { io, ReciverSoketId } from "../Soket/socket.io.js";
import { generateStreamToken } from "../Stream.js";

export const sendMessage = async (req, res) => {
  try {
      const senderId = req.id;
      const receiverId = req.params.id;
      const { text } = req.body;

      // Find existing conversation
      let conversation = await Conversation.findOne({
          participants: { $all: [senderId, receiverId] },
      });

      // Create new conversation if it doesn't exist
      if (!conversation) {
          conversation = await Conversation.create({
              participants: [senderId, receiverId],
              messages: []
          });
      }

      // Create new message
      const newMessage = await Message.create({
          senderId,
          receiverId,
          text
      });

      // Add message to conversation
      conversation.messages.push(newMessage._id);
      await conversation.save();

      // Socket.io implementation - FIXED
      const socketReceiverId = ReciverSoketId(receiverId);
      if (socketReceiverId && io) { // Added null check for io
          io.to(socketReceiverId).emit("newMessage", newMessage);
      }

      //real time notification
      if (senderId !== receiverId) {
        const sendMessagesNoti = {
          type: "Message",
          userId: senderId
        };
        const receiverSocketId = ReciverSoketId(receiverId);
        if (receiverSocketId && io) {
          io.to(receiverSocketId).emit("sendMessagesNoti", sendMessagesNoti);
        }
      }
      
      

      return res.status(200).json({
          success: true,
          newMessage
      });

  } catch (error) {
      console.log("SendMessage Error", error);
      return res.status(500).json({
          message: "Internal server problem",
          success: false
      });
  }
};

export const getMessage = async (req, res) => {
  try {
    const senderId = req.id;
    const receiverId = req.params.id;

    // Find single conversation between two users
    const conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] }
    }).populate("messages"); // Optional: populates message details

    // If no conversation found, return empty array
    if (!conversation) {
      return res.status(200).json({ messages: [], success: true });
    }

    return res.status(200).json({
      messages: conversation.messages,
      success: true
    });

  } catch (error) {
    console.log("getMessage Error:", error);
    return res.status(500).json({
      message: "Internal server problem",
      success: false
    });
  }
};


// Generate Stream token for current user
export const getStreamToken = async (req, res) => {
  try {
    const token = generateStreamToken(req.id);
    if (!token) {
      return res.status(500).json({
        message: "Failed to generate Stream token",
        success: false,
      });
    }
    return res.status(200).json({ token, success: true });
  } catch (error) {
    console.error("getStreamToken Error:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};


// export const sendLinkMessage = async (req, res) => {
//   try {
//     const senderId = req.user._id;
//     const receiverId = req.params.receiverId;
//     const { text } = req.body;

//     if (!text || !text.trim()) {
//       return res.status(400).json({ success: false, message: "Message cannot be empty" });
//     }

//     if (!receiverId) {
//       return res.status(400).json({ success: false, message: "Receiver ID is required" });
//     }

//     // Optional: Check if receiver exists
//     const receiverExists = await User.findById(receiverId);
//     if (!receiverExists) {
//       return res.status(404).json({ success: false, message: "Receiver not found" });
//     }

//     const newMessage = await Message.create({
//       sender: senderId,
//       receiver: receiverId,
//       text: text.trim(),
//     });

//     const populatedMessage = await newMessage.populate("sender", "username profilePicture");

//     res.status(201).json({ success: true, newMessage: populatedMessage });
//   } catch (error) {
//     console.error("Send message error:", error);
//     res.status(500).json({ success: false, message: "Internal server error" });
//   }
// };