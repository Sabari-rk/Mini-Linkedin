"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  Send,
  Search,
  Phone,
  Video,
  MoreHorizontal,
  Paperclip,
  Image,
  Smile,
  ArrowLeft,
  Circle,
  CheckCheck,
  Check,
  Plus,
  X,
  File,
} from "lucide-react";
import Link from "next/link";

// In-memory message store (simulates a real backend)
const MESSAGE_STORE_KEY = "minilinkedin_messages";
const CONTACTS_KEY = "minilinkedin_contacts";

function getStoredMessages() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(MESSAGE_STORE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveMessages(messages) {
  if (typeof window === "undefined") return;
  localStorage.setItem(MESSAGE_STORE_KEY, JSON.stringify(messages));
}

function getConversationKey(uid1, uid2) {
  return [uid1, uid2].sort().join("_");
}

const DEMO_CONTACTS = [
  {
    id: "demo_sarah",
    name: "Sarah Johnson",
    headline: "Senior Developer at TechCorp",
    online: true,
    profilePicture: null,
    lastMessage: "That sounds great! Let's connect.",
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    unread: 2,
  },
  {
    id: "demo_michael",
    name: "Michael Chen",
    headline: "Product Manager at StartupXYZ",
    online: false,
    profilePicture: null,
    lastMessage: "Thanks for the recommendation!",
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    unread: 0,
  },
  {
    id: "demo_emily",
    name: "Emily Davis",
    headline: "UX Designer at DesignStudio",
    online: true,
    profilePicture: null,
    lastMessage: "I'll review the designs and get back to you.",
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    unread: 1,
  },
  {
    id: "demo_james",
    name: "James Wilson",
    headline: "CTO at Innovate Inc.",
    online: false,
    profilePicture: null,
    lastMessage: "Looking forward to our meeting tomorrow.",
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    unread: 0,
  },
];

const DEMO_MESSAGES = {
  demo_sarah: [
    {
      id: "m1",
      senderId: "demo_sarah",
      text: "Hi! I saw your post about React performance optimization. Really insightful!",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      read: true,
    },
    {
      id: "m2",
      senderId: "me",
      text: "Thank you! I've been working on some interesting techniques lately.",
      timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      read: true,
    },
    {
      id: "m3",
      senderId: "demo_sarah",
      text: "Would you be open to a quick call to discuss collaboration?",
      timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      read: true,
    },
    {
      id: "m4",
      senderId: "demo_sarah",
      text: "That sounds great! Let's connect.",
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      read: false,
    },
  ],
  demo_emily: [
    {
      id: "m5",
      senderId: "demo_emily",
      text: "I'll review the designs and get back to you.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      read: false,
    },
  ],
};

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatMessageTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState(DEMO_CONTACTS);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState({});
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [sendingFile, setSendingFile] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    // Load stored messages and merge with demo messages
    const stored = getStoredMessages();
    setMessages({ ...DEMO_MESSAGES, ...stored });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedContact]);

  const selectContact = (contact) => {
    setSelectedContact(contact);
    setShowMobileChat(true);
    // Mark messages as read
    setContacts((prev) =>
      prev.map((c) => (c.id === contact.id ? { ...c, unread: 0 } : c))
    );
  };

  const sendMessage = useCallback(() => {
    if (!newMessage.trim() || !selectedContact) return;

    const msg = {
      id: `msg_${Date.now()}`,
      senderId: user?.uid || "me",
      text: newMessage.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    };

    const key = selectedContact.id;
    const updated = {
      ...messages,
      [key]: [...(messages[key] || []), msg],
    };
    setMessages(updated);

    // Update contact last message
    setContacts((prev) =>
      prev.map((c) =>
        c.id === selectedContact.id
          ? { ...c, lastMessage: msg.text, lastMessageTime: msg.timestamp }
          : c
      )
    );

    // Save to localStorage
    const stored = getStoredMessages();
    stored[key] = updated[key];
    saveMessages(stored);

    setNewMessage("");

    // Auto-reply for demo
    if (selectedContact.id.startsWith("demo_")) {
      setTimeout(() => {
        const replies = [
          "That's interesting! Tell me more.",
          "I appreciate you sharing that.",
          "Sounds good to me!",
          "Let's definitely follow up on this.",
          "Great point! I hadn't thought of it that way.",
        ];
        const reply = {
          id: `reply_${Date.now()}`,
          senderId: selectedContact.id,
          text: replies[Math.floor(Math.random() * replies.length)],
          timestamp: new Date().toISOString(),
          read: false,
        };
        setMessages((prev) => ({
          ...prev,
          [key]: [...(prev[key] || []), reply],
        }));
      }, 1500);
    }
  }, [newMessage, selectedContact, messages, user]);

  const handleFileUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file || !selectedContact) return;
    setSendingFile(true);

    setTimeout(() => {
      const msg = {
        id: `file_${Date.now()}`,
        senderId: user?.uid || "me",
        text: "",
        file: {
          name: file.name,
          type: file.type,
          url: URL.createObjectURL(file),
          fileType: type,
        },
        timestamp: new Date().toISOString(),
        read: false,
      };
      const key = selectedContact.id;
      setMessages((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), msg],
      }));
      setSendingFile(false);
    }, 800);
  };

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentMessages = selectedContact
    ? messages[selectedContact.id] || []
    : [];

  const totalUnread = contacts.reduce((sum, c) => sum + (c.unread || 0), 0);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Sign in to view messages</h2>
          <Link href="/auth/login">
            <Button className="bg-blue-600 text-white mt-4">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pt-2">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200" style={{ height: "calc(100vh - 120px)" }}>
          <div className="flex h-full">
            {/* Contacts sidebar */}
            <div className={`w-full md:w-80 border-r border-gray-200 flex flex-col ${showMobileChat ? "hidden md:flex" : "flex"}`}>
              {/* Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-bold text-gray-900">
                    Messages {totalUnread > 0 && (
                      <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{totalUnread}</span>
                    )}
                  </h2>
                  <Button size="sm" variant="ghost" className="rounded-full">
                    <Plus className="h-5 w-5" />
                  </Button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Search messages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Contact list */}
              <div className="flex-1 overflow-y-auto">
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.id}
                    onClick={() => selectContact(contact)}
                    className={`flex items-center p-4 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                      selectedContact?.id === contact.id ? "bg-blue-50" : ""
                    }`}
                  >
                    <div className="relative mr-3">
                      {contact.profilePicture ? (
                        <img src={contact.profilePicture} className="w-12 h-12 rounded-full object-cover" alt={contact.name} />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                          {getInitials(contact.name)}
                        </div>
                      )}
                      {contact.online && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-semibold text-gray-900 truncate ${contact.unread ? "font-bold" : ""}`}>
                          {contact.name}
                        </span>
                        <span className="text-xs text-gray-400 ml-2 shrink-0">
                          {formatMessageTime(contact.lastMessageTime)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500 truncate">{contact.lastMessage}</p>
                        {contact.unread > 0 && (
                          <span className="ml-2 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center shrink-0">
                            {contact.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat area */}
            <div className={`flex-1 flex flex-col ${!showMobileChat ? "hidden md:flex" : "flex"}`}>
              {selectedContact ? (
                <>
                  {/* Chat header */}
                  <div className="flex items-center p-4 border-b border-gray-200 bg-white">
                    <button
                      className="md:hidden mr-3 p-1"
                      onClick={() => setShowMobileChat(false)}
                    >
                      <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <div className="relative mr-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                        {getInitials(selectedContact.name)}
                      </div>
                      {selectedContact.online && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{selectedContact.name}</h3>
                      <p className="text-xs text-gray-500">
                        {selectedContact.online ? (
                          <span className="text-green-600">● Active now</span>
                        ) : (
                          "Offline"
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" className="rounded-full" title="Video call">
                        <Video className="h-5 w-5 text-gray-600" />
                      </Button>
                      <Button size="sm" variant="ghost" className="rounded-full" title="Voice call">
                        <Phone className="h-5 w-5 text-gray-600" />
                      </Button>
                      <Button size="sm" variant="ghost" className="rounded-full">
                        <MoreHorizontal className="h-5 w-5 text-gray-600" />
                      </Button>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                    {currentMessages.map((msg) => {
                      const isMe = msg.senderId === (user?.uid || "me") || msg.senderId === "me";
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                        >
                          {!isMe && (
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold mr-2 self-end shrink-0">
                              {getInitials(selectedContact.name)}
                            </div>
                          )}
                          <div className={`max-w-xs lg:max-w-md`}>
                            {msg.file ? (
                              <div className={`rounded-2xl overflow-hidden shadow-sm ${isMe ? "rounded-br-sm" : "rounded-bl-sm"}`}>
                                {msg.file.fileType === "image" ? (
                                  <img src={msg.file.url} alt={msg.file.name} className="max-w-full rounded-lg" style={{ maxHeight: 200 }} />
                                ) : (
                                  <div className={`flex items-center gap-2 px-4 py-3 ${isMe ? "bg-blue-600 text-white" : "bg-white text-gray-900"}`}>
                                    <File className="h-5 w-5 shrink-0" />
                                    <span className="text-sm truncate">{msg.file.name}</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div
                                className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
                                  isMe
                                    ? "bg-blue-600 text-white rounded-br-sm"
                                    : "bg-white text-gray-900 rounded-bl-sm border border-gray-200"
                                }`}
                              >
                                {msg.text}
                              </div>
                            )}
                            <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                              <span className="text-xs text-gray-400">{formatMessageTime(msg.timestamp)}</span>
                              {isMe && (
                                msg.read
                                  ? <CheckCheck className="h-3 w-3 text-blue-400" />
                                  : <Check className="h-3 w-3 text-gray-400" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {sendingFile && (
                      <div className="flex justify-end">
                        <div className="bg-blue-100 rounded-2xl px-4 py-2 text-sm text-blue-600 animate-pulse">
                          Sending file...
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input */}
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex items-end gap-2">
                      <div className="flex gap-1">
                        <input
                          type="file"
                          ref={imageInputRef}
                          onChange={(e) => handleFileUpload(e, "image")}
                          accept="image/*,video/*"
                          className="hidden"
                        />
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={(e) => handleFileUpload(e, "file")}
                          className="hidden"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-full text-gray-500"
                          onClick={() => imageInputRef.current?.click()}
                          title="Send image/video"
                        >
                          <Image className="h-5 w-5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-full text-gray-500"
                          onClick={() => fileInputRef.current?.click()}
                          title="Send file"
                        >
                          <Paperclip className="h-5 w-5" />
                        </Button>
                      </div>
                      <div className="flex-1 relative">
                        <textarea
                          className="w-full px-4 py-2.5 bg-gray-100 rounded-2xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                          placeholder="Write a message..."
                          rows={1}
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              sendMessage();
                            }
                          }}
                          style={{ maxHeight: 120, overflowY: "auto" }}
                        />
                      </div>
                      <Button
                        className="rounded-full bg-blue-600 text-white h-10 w-10 p-0 flex items-center justify-center shrink-0"
                        onClick={sendMessage}
                        disabled={!newMessage.trim()}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                  <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-4">
                    <Send className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-1">Your Messages</h3>
                  <p className="text-sm text-center max-w-xs">Select a conversation from the left to start chatting</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
