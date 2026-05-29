const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const User = require("../models/User");
const { verifyToken } = require("../middleware/auth");

// Get conversation history with a specific user
router.get("/:contactId", verifyToken, async (req, res) => {
  try {
    const currentUserId = req.user.uid;
    const { contactId } = req.params;

    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: contactId },
        { senderId: contactId, receiverId: currentUserId },
      ],
    }).sort({ timestamp: 1 });

    // Mark messages as read
    await Message.updateMany(
      { senderId: contactId, receiverId: currentUserId, read: false },
      { $set: { read: true } }
    );

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
});

// Get list of recent conversations (contacts)
router.get("/user/conversations", verifyToken, async (req, res) => {
  try {
    const currentUserId = req.user.uid;

    // Find all users the current user is connected with
    const currentUser = await User.findOne({ firebaseUid: currentUserId });
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    // Or we can just fetch everyone the user has exchanged messages with
    // For simplicity, let's just fetch all connections as potential contacts
    const contacts = await User.find({
      firebaseUid: { $in: currentUser.connections || [] }
    }).select("firebaseUid name headline profilePicture");

    // Fetch latest message and unread count for each contact
    const conversations = await Promise.all(contacts.map(async (contact) => {
      const lastMessage = await Message.findOne({
        $or: [
          { senderId: currentUserId, receiverId: contact.firebaseUid },
          { senderId: contact.firebaseUid, receiverId: currentUserId },
        ]
      }).sort({ timestamp: -1 });

      const unreadCount = await Message.countDocuments({
        senderId: contact.firebaseUid,
        receiverId: currentUserId,
        read: false
      });

      return {
        id: contact.firebaseUid,
        name: contact.name,
        headline: contact.headline,
        profilePicture: contact.profilePicture,
        online: false, // You could integrate presence here
        lastMessage: lastMessage ? lastMessage.text || (lastMessage.file ? "Sent a file" : "") : "",
        lastMessageTime: lastMessage ? lastMessage.timestamp : null,
        unread: unreadCount
      };
    }));

    // Sort by most recent message
    conversations.sort((a, b) => {
      if (!a.lastMessageTime) return 1;
      if (!b.lastMessageTime) return -1;
      return new Date(b.lastMessageTime) - new Date(a.lastMessageTime);
    });

    res.json(conversations);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ message: "Failed to fetch conversations" });
  }
});

module.exports = router;
