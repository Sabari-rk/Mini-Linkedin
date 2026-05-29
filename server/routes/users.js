const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { verifyToken } = require("../middleware/auth");

// ─── Health / Test ──────────────────────────────────────────────────────────

router.get("/test", (req, res) => {
  res.json({ message: "Users router is working!", timestamp: new Date().toISOString() });
});

// ─── Get all users ───────────────────────────────────────────────────────────

router.get("/", async (req, res) => {
  try {
    const users = await User.find({}).select("-__v -connectionRequests");
    res.json({ message: "Users fetched successfully", count: users.length, users });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: error.message });
  }
});

// ─── Search users ────────────────────────────────────────────────────────────

router.get("/search", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) return res.json([]);

    const users = await User.find({
      name: { $regex: q.trim(), $options: "i" },
    })
      .select("firebaseUid name headline bio profilePicture location")
      .limit(10);

    res.json(users);
  } catch (error) {
    console.error("Error searching users:", error);
    res.status(500).json({ message: "Failed to search users" });
  }
});

// ─── Debug route ─────────────────────────────────────────────────────────────

router.get("/debug/all", async (req, res) => {
  try {
    const users = await User.find({}).select("name firebaseUid email").limit(10);
    res.json({ count: users.length, users });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// ─── Get user profile ────────────────────────────────────────────────────────

router.get("/:firebaseUid", async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.params.firebaseUid }).select("-__v");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── Create or update user profile ──────────────────────────────────────────

router.post("/", verifyToken, async (req, res) => {
  try {
    const { firebaseUid, email, name, bio, headline, profilePicture, location, website } = req.body;

    if (!firebaseUid || !email) {
      return res.status(400).json({ message: "firebaseUid and email are required" });
    }
    
    if (req.user.uid !== firebaseUid) {
      return res.status(403).json({ message: "Forbidden: User ID does not match token" });
    }

    let user = await User.findOne({ firebaseUid });

    if (user) {
      // Update existing user — only overwrite fields that were sent
      if (name !== undefined) user.name = name;
      if (bio !== undefined) user.bio = bio;
      if (headline !== undefined) user.headline = headline;
      if (profilePicture !== undefined) user.profilePicture = profilePicture;
      if (location !== undefined) user.location = location;
      if (website !== undefined) user.website = website;
      await user.save();
    } else {
      // Create new user
      user = new User({
        firebaseUid,
        email,
        name: name || "",
        bio: bio || "",
        headline: headline || "",
        profilePicture: profilePicture || "",
        location: location || "",
        website: website || "",
      });
      await user.save();
    }

    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// ─── Complete profile ────────────────────────────────────────────────────────

router.post("/complete-profile", verifyToken, async (req, res) => {
  try {
    const { firebaseUid, name, headline, bio, profilePicture, location, website } = req.body;
    
    if (req.user.uid !== firebaseUid) {
      return res.status(403).json({ message: "Forbidden: User ID does not match token" });
    }

    if (!name || !headline || !bio || !profilePicture) {
      return res.status(400).json({
        message: "Required fields: name, headline, bio, and profile picture",
      });
    }

    const user = await User.findOne({ firebaseUid });
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = name;
    user.headline = headline;
    user.bio = bio;
    user.profilePicture = profilePicture;
    if (location !== undefined) user.location = location;
    if (website !== undefined) user.website = website;
    user.isProfileComplete = true;

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// ─── Update user profile ─────────────────────────────────────────────────────

router.put("/:firebaseUid", verifyToken, async (req, res) => {
  try {
    const { firebaseUid } = req.params;
    
    // Ensure the token matches the user being updated
    if (req.user.uid !== firebaseUid) {
      return res.status(403).json({ message: "Forbidden: Cannot update another user's profile" });
    }
    const allowedUpdates = ["name", "bio", "headline", "profilePicture", "location", "website", "isProfileComplete"];
    const updates = req.body;

    const user = await User.findOne({ firebaseUid });
    if (!user) return res.status(404).json({ message: "User not found" });

    allowedUpdates.forEach((key) => {
      if (updates[key] !== undefined) user[key] = updates[key];
    });

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// ─── Connections ─────────────────────────────────────────────────────────────

// Send a connection request
router.post("/:firebaseUid/connect", verifyToken, async (req, res) => {
  try {
    const { firebaseUid } = req.params;       // target user
    const { fromUid } = req.body;             // requester

    // Ensure the token matches the requester
    if (req.user.uid !== fromUid) {
      return res.status(403).json({ message: "Forbidden: Sender ID does not match token" });
    }

    if (firebaseUid === fromUid) {
      return res.status(400).json({ message: "Cannot connect to yourself" });
    }

    const targetUser = await User.findOne({ firebaseUid });
    if (!targetUser) return res.status(404).json({ message: "User not found" });

    if (targetUser.connections.includes(fromUid)) {
      return res.status(400).json({ message: "Already connected" });
    }
    if (targetUser.connectionRequests.includes(fromUid)) {
      return res.status(400).json({ message: "Connection request already sent" });
    }

    targetUser.connectionRequests.push(fromUid);
    await targetUser.save();

    const io = req.app.get("io");
    const Notification = require("../models/Notification");
    
    // Find requester to get their name
    const requester = await User.findOne({ firebaseUid: fromUid });
    const requesterName = requester ? requester.name : "Someone";

    const newNotif = new Notification({
      recipientId: firebaseUid,
      actorId: fromUid,
      actorName: requesterName,
      type: "connection_request",
      text: `${requesterName} sent you a connection request.`,
      link: "/network",
      actionable: true,
      actionType: "connection_request"
    });
    await newNotif.save();

    if (io) {
      io.to(firebaseUid).emit("new_connection_request", { fromUid });
      io.to(firebaseUid).emit("new_notification", {
        id: newNotif._id,
        type: "connection_request",
        byName: requesterName,
        timestamp: newNotif.timestamp
      });
    }

    res.json({ message: "Connection request sent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Accept or decline a connection request
router.post("/:firebaseUid/connection-response", verifyToken, async (req, res) => {
  try {
    const { firebaseUid } = req.params;   // user responding
    const { fromUid, accept } = req.body;

    // Ensure the token matches the user responding
    if (req.user.uid !== firebaseUid) {
      return res.status(403).json({ message: "Forbidden: Cannot respond for another user" });
    }

    const user = await User.findOne({ firebaseUid });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Remove from requests regardless of accept/decline
    user.connectionRequests = user.connectionRequests.filter((uid) => uid !== fromUid);

    if (accept) {
      if (!user.connections.includes(fromUid)) user.connections.push(fromUid);

      // Also add reverse connection
      const requester = await User.findOne({ firebaseUid: fromUid });
      if (requester && !requester.connections.includes(firebaseUid)) {
        requester.connections.push(firebaseUid);
        await requester.save();
      }
    }

    await user.save();

    const io = req.app.get("io");
    if (accept) {
      const Notification = require("../models/Notification");
      const newNotif = new Notification({
        recipientId: fromUid,
        actorId: firebaseUid,
        actorName: user.name,
        type: "connection_accepted",
        text: `${user.name} accepted your connection request.`,
        link: "/network"
      });
      await newNotif.save();

      if (io) {
        io.to(fromUid).emit("connection_accepted", { byUid: firebaseUid });
        io.to(fromUid).emit("new_notification", {
          id: newNotif._id,
          type: "connection_accepted",
          byName: user.name,
          timestamp: newNotif.timestamp
        });
      }
    }

    res.json({ message: accept ? "Connection accepted" : "Connection declined" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove a connection
router.delete("/:firebaseUid/connect/:targetUid", verifyToken, async (req, res) => {
  try {
    const { firebaseUid, targetUid } = req.params;
    
    // Ensure the token matches the user removing the connection
    if (req.user.uid !== firebaseUid) {
      return res.status(403).json({ message: "Forbidden: Cannot modify another user's connections" });
    }

    const user = await User.findOne({ firebaseUid });
    const targetUser = await User.findOne({ firebaseUid: targetUid });

    if (!user || !targetUser) return res.status(404).json({ message: "User not found" });

    user.connections = user.connections.filter((uid) => uid !== targetUid);
    targetUser.connections = targetUser.connections.filter((uid) => uid !== firebaseUid);

    await Promise.all([user.save(), targetUser.save()]);
    res.json({ message: "Connection removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get connections list for a user
router.get("/:firebaseUid/connections", async (req, res) => {
  try {
    const { firebaseUid } = req.params;
    const user = await User.findOne({ firebaseUid }).select("connections connectionRequests");
    if (!user) return res.status(404).json({ message: "User not found" });

    const connections = await User.find({
      firebaseUid: { $in: user.connections },
    }).select("firebaseUid name headline profilePicture location");

    res.json({ connections, connectionRequests: user.connectionRequests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
