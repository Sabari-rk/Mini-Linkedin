const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  senderId: {
    type: String,
    required: true,
  },
  receiverId: {
    type: String,
    required: true,
  },
  text: {
    type: String,
    default: "",
  },
  file: {
    name: String,
    type: String,
    url: String,
    fileType: String,
  },
  read: {
    type: Boolean,
    default: false,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Indexes for faster querying of chat history between two users
MessageSchema.index({ senderId: 1, receiverId: 1, timestamp: -1 });
MessageSchema.index({ receiverId: 1, senderId: 1, timestamp: -1 });

module.exports = mongoose.model("Message", MessageSchema);
