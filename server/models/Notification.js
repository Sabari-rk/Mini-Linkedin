const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema({
  recipientId: { type: String, required: true }, // The user receiving the notification
  actorId: { type: String, required: true }, // The user who performed the action
  actorName: { type: String, required: true },
  actorAvatar: { type: String }, // Optional
  type: { 
    type: String, 
    enum: ["like", "comment", "connection_request", "connection_accepted", "post", "mention", "job"],
    required: true 
  },
  text: { type: String, required: true },
  link: { type: String, default: "/" }, // Link to redirect when clicked
  read: { type: Boolean, default: false },
  actionable: { type: Boolean, default: false }, // If true, requires an action like accept/decline
  actionType: { type: String }, // e.g., "connection_request"
  timestamp: { type: Date, default: Date.now }
});

// Index to quickly fetch notifications for a specific user, sorted by time
NotificationSchema.index({ recipientId: 1, timestamp: -1 });

module.exports = mongoose.model("Notification", NotificationSchema);
