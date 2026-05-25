const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      default: "",
      maxlength: 2000,
    },
    headline: {
      type: String,
      default: "",
      maxlength: 220,
    },
    profilePicture: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
      maxlength: 100,
    },
    website: {
      type: String,
      default: "",
      maxlength: 200,
    },
    // Connections stored as array of firebaseUids
    connections: {
      type: [String],
      default: [],
    },
    // Connection requests (pending)
    connectionRequests: {
      type: [String],
      default: [],
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for connection count
userSchema.virtual("connectionCount").get(function () {
  return this.connections.length;
});

// Ensure virtuals are included when converting to JSON
userSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("User", userSchema);
