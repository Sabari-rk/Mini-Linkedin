"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  Send,
  Search,
  Phone,
  Video,
  MoreHorizontal,
  Paperclip,
  Image as ImageIcon,
  Smile,
  ArrowLeft,
  Circle,
  CheckCheck,
  Check,
  Plus,
  X,
  File,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { io } from "socket.io-client";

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
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState({});
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [sendingFile, setSendingFile] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const socketRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    if (!user) return;

    const API_URL = process.env.NEXT_PUBLIC_API_URL 
      ? process.env.NEXT_PUBLIC_API_URL.replace("/api", "") 
      : "http://localhost:5000";
      
    socketRef.current = io(API_URL);

    socketRef.current.on("connect", () => {
      console.log("Connected to socket server");
      socketRef.current.emit("join", user.uid);
    });

    socketRef.current.on("receive_message", (msg) => {
      // Determine which conversation this message belongs to
      const isFromMe = msg.senderId === user.uid;
      const conversationId = isFromMe ? msg.receiverId : msg.senderId;

      setMessages((prev) => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] || []), msg],
      }));

      // Update contact list with last message
      setContacts((prevContacts) => {
        const updated = prevContacts.map((c) => {
          if (c.id === conversationId) {
            return {
              ...c,
              lastMessage: msg.text || (msg.file ? "Sent a file" : ""),
              lastMessageTime: msg.timestamp,
              unread: (isFromMe || (selectedContact && selectedContact.id === conversationId)) 
                ? 0 
                : (c.unread || 0) + 1
            };
          }
          return c;
        });
        
        // Sort contacts by latest message
        return updated.sort((a, b) => {
          if (!a.lastMessageTime) return 1;
          if (!b.lastMessageTime) return -1;
          return new Date(b.lastMessageTime) - new Date(a.lastMessageTime);
        });
      });
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [user, selectedContact]);

  // Fetch initial conversations
  useEffect(() => {
    const fetchConversations = async () => {
      if (!user) return;
      try {
        const res = await fetchWithAuth("/api/messages/conversations");
        if (res.ok) {
          const data = await res.json();
          setContacts(data);
        }
      } catch (error) {
        console.error("Failed to fetch conversations:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, [user]);

  // Fetch message history when a contact is selected
  useEffect(() => {
    const fetchHistory = async () => {
      if (!selectedContact || !user) return;
      
      // If we already loaded messages, maybe don't reload or just refresh?
      // Let's refresh to ensure we have latest, but show existing ones meanwhile
      try {
        const res = await fetchWithAuth(`/api/messages/${selectedContact.id}`);
        if (res.ok) {
          const data = await res.json();
          setMessages((prev) => ({
            ...prev,
            [selectedContact.id]: data,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch history:", error);
      }
    };
    fetchHistory();
  }, [selectedContact, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedContact]);

  const selectContact = (contact) => {
    setSelectedContact(contact);
    setShowMobileChat(true);
    // Mark messages as read locally
    setContacts((prev) =>
      prev.map((c) => (c.id === contact.id ? { ...c, unread: 0 } : c))
    );
  };

  const sendMessage = useCallback(() => {
    if (!newMessage.trim() || !selectedContact || !user || !socketRef.current) return;

    const text = newMessage.trim();
    
    // Emit via socket
    socketRef.current.emit("send_message", {
      senderId: user.uid,
      receiverId: selectedContact.id,
      text: text,
      file: null
    });

    setNewMessage("");
  }, [newMessage, selectedContact, user]);

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file || !selectedContact || !user || !socketRef.current) return;
    
    setSendingFile(true);

    try {
      // First upload the file
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetchWithAuth("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      
      const data = await res.json();
      
      // Send file message via socket
      socketRef.current.emit("send_message", {
        senderId: user.uid,
        receiverId: selectedContact.id,
        text: "",
        file: {
          name: data.fileName || file.name,
          type: data.resourceType === "video" ? "video" : type,
          url: data.url,
          fileType: type,
        }
      });
      
    } catch (error) {
      console.error("File upload error:", error);
      alert("Failed to upload file");
    } finally {
      setSendingFile(false);
    }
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
                {loading ? (
                  <div className="flex justify-center p-8">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  </div>
                ) : filteredContacts.length > 0 ? (
                  filteredContacts.map((contact) => (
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
                            {contact.lastMessageTime ? formatMessageTime(contact.lastMessageTime) : ""}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-gray-500 truncate">
                            {contact.lastMessage || "Click to start chatting"}
                          </p>
                          {contact.unread > 0 && (
                            <span className="ml-2 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center shrink-0">
                              {contact.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-gray-500 text-sm">
                    No conversations yet. Connect with people to start chatting!
                  </div>
                )}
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
                      {selectedContact.profilePicture ? (
                        <img src={selectedContact.profilePicture} className="w-10 h-10 rounded-full object-cover" alt={selectedContact.name} />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                          {getInitials(selectedContact.name)}
                        </div>
                      )}
                      {selectedContact.online && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{selectedContact.name}</h3>
                      <p className="text-xs text-gray-500 truncate">
                        {selectedContact.headline}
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
                    {currentMessages.length > 0 ? currentMessages.map((msg) => {
                      const isMe = msg.senderId === user.uid;
                      return (
                        <div
                          key={msg._id || msg.id}
                          className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                        >
                          {!isMe && (
                            <div className="mr-2 self-end shrink-0">
                              {selectedContact.profilePicture ? (
                                <img src={selectedContact.profilePicture} className="w-8 h-8 rounded-full object-cover" />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">
                                  {getInitials(selectedContact.name)}
                                </div>
                              )}
                            </div>
                          )}
                          <div className={`max-w-xs lg:max-w-md`}>
                            {msg.file ? (
                              <div className={`rounded-2xl overflow-hidden shadow-sm ${isMe ? "rounded-br-sm" : "rounded-bl-sm"}`}>
                                {msg.file.fileType === "image" ? (
                                  <img src={msg.file.url} alt={msg.file.name} className="max-w-full rounded-lg" style={{ maxHeight: 200 }} />
                                ) : (
                                  <a href={msg.file.url} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 py-3 ${isMe ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-white text-gray-900 hover:bg-gray-50"} transition-colors cursor-pointer`}>
                                    <File className="h-5 w-5 shrink-0" />
                                    <span className="text-sm truncate">{msg.file.name}</span>
                                  </a>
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
                    }) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-400">
                        <p className="text-sm">No messages yet.</p>
                        <p className="text-xs">Send a message to start the conversation!</p>
                      </div>
                    )}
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
                          <ImageIcon className="h-5 w-5" />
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
