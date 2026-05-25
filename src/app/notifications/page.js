"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  Bell,
  ThumbsUp,
  MessageSquare,
  UserPlus,
  Briefcase,
  Share2,
  Heart,
  Star,
  Check,
  Settings,
  Filter,
  X,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

const NOTIFICATION_TYPES = {
  like: { icon: ThumbsUp, color: "text-blue-600", bg: "bg-blue-100" },
  comment: { icon: MessageSquare, color: "text-green-600", bg: "bg-green-100" },
  connection: { icon: UserPlus, color: "text-purple-600", bg: "bg-purple-100" },
  job: { icon: Briefcase, color: "text-orange-600", bg: "bg-orange-100" },
  share: { icon: Share2, color: "text-teal-600", bg: "bg-teal-100" },
  mention: { icon: Star, color: "text-yellow-600", bg: "bg-yellow-100" },
  post: { icon: Bell, color: "text-gray-600", bg: "bg-gray-100" },
};

const INITIAL_NOTIFICATIONS = [
  {
    id: "n1",
    type: "like",
    text: "Sarah Johnson and 12 others liked your post about React performance.",
    time: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    read: false,
    avatar: null,
    actorName: "Sarah Johnson",
    link: "/",
  },
  {
    id: "n2",
    type: "connection",
    text: "Michael Chen accepted your connection request.",
    time: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    read: false,
    avatar: null,
    actorName: "Michael Chen",
    link: "/network",
  },
  {
    id: "n3",
    type: "comment",
    text: "Emily Davis commented on your post: \"Great insights! This really helped me understand the concept better.\"",
    time: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: false,
    avatar: null,
    actorName: "Emily Davis",
    link: "/",
  },
  {
    id: "n4",
    type: "job",
    text: "New job alert: Senior Frontend Developer at TechCorp matches your profile.",
    time: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    read: true,
    avatar: null,
    actorName: "TechCorp",
    link: "/jobs",
  },
  {
    id: "n5",
    type: "mention",
    text: "James Wilson mentioned you in a comment: \"@you should check this out!\"",
    time: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    read: true,
    avatar: null,
    actorName: "James Wilson",
    link: "/",
  },
  {
    id: "n6",
    type: "share",
    text: "Priya Sharma shared your post about career development tips.",
    time: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    read: true,
    avatar: null,
    actorName: "Priya Sharma",
    link: "/",
  },
  {
    id: "n7",
    type: "connection",
    text: "Alex Martinez sent you a connection request.",
    time: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    read: true,
    avatar: null,
    actorName: "Alex Martinez",
    link: "/network",
    actionable: true,
    actionType: "connection_request",
  },
  {
    id: "n8",
    type: "like",
    text: "Your article about TypeScript best practices got 50 likes!",
    time: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    read: true,
    avatar: null,
    actorName: "Multiple users",
    link: "/",
  },
  {
    id: "n9",
    type: "post",
    text: "Jordan Lee posted for the first time in a while: \"Excited to share my new project!\"",
    time: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    read: true,
    avatar: null,
    actorName: "Jordan Lee",
    link: "/",
  },
];

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState("all");
  const [connectionActions, setConnectionActions] = useState({});
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleConnectionAction = (notifId, action) => {
    setConnectionActions((prev) => ({ ...prev, [notifId]: action }));
    markRead(notifId);
  };

  const refreshNotifications = () => {
    setLoading(true);
    setTimeout(() => {
      // Add a new simulated notification
      const newNotif = {
        id: `n_${Date.now()}`,
        type: "like",
        text: "Someone just liked your latest post!",
        time: new Date().toISOString(),
        read: false,
        avatar: null,
        actorName: "A new user",
        link: "/",
      };
      setNotifications((prev) => [newNotif, ...prev]);
      setLoading(false);
    }, 1000);
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "all") return true;
    if (filter === "unread") return !n.read;
    if (filter === "connections") return n.type === "connection";
    if (filter === "jobs") return n.type === "job";
    return true;
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Sign in to view notifications</h2>
          <Link href="/auth/login">
            <Button className="bg-blue-600 text-white mt-4">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pt-4">
      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-gray-500">{unreadCount} new notifications</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={refreshNotifications}
              className="text-gray-600"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-600">
              <Settings className="h-4 w-4" />
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllRead}
                className="text-blue-600 text-sm font-medium"
              >
                Mark all as read
              </Button>
            )}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {[
            { key: "all", label: "All" },
            { key: "unread", label: `Unread${unreadCount > 0 ? ` (${unreadCount})` : ""}` },
            { key: "connections", label: "Connections" },
            { key: "jobs", label: "Jobs" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === tab.key
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notifications list */}
        <Card>
          <CardContent className="p-0">
            {filteredNotifications.length === 0 ? (
              <div className="py-16 text-center text-gray-400">
                <Bell className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p className="text-lg font-medium">No notifications</p>
                <p className="text-sm mt-1">You're all caught up!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredNotifications.map((notif) => {
                  const typeConfig = NOTIFICATION_TYPES[notif.type] || NOTIFICATION_TYPES.post;
                  const Icon = typeConfig.icon;
                  const action = connectionActions[notif.id];

                  return (
                    <div
                      key={notif.id}
                      className={`flex items-start gap-3 p-4 transition-colors hover:bg-gray-50 cursor-pointer relative group ${
                        !notif.read ? "bg-blue-50 hover:bg-blue-50/80" : ""
                      }`}
                      onClick={() => markRead(notif.id)}
                    >
                      {/* Avatar with type icon */}
                      <div className="relative shrink-0">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold text-sm">
                          {getInitials(notif.actorName)}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-6 h-6 ${typeConfig.bg} ${typeConfig.color} rounded-full flex items-center justify-center border-2 border-white`}>
                          <Icon className="h-3 w-3" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm leading-snug ${!notif.read ? "font-medium text-gray-900" : "text-gray-700"}`}>
                          {notif.text}
                        </p>
                        <p className={`text-xs mt-1 ${!notif.read ? "text-blue-600 font-medium" : "text-gray-400"}`}>
                          {formatTime(notif.time)}
                        </p>

                        {/* Actionable: connection request */}
                        {notif.actionable && notif.actionType === "connection_request" && !action && (
                          <div className="flex gap-2 mt-2">
                            <Button
                              size="sm"
                              className="bg-blue-600 text-white text-xs h-8 px-4"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleConnectionAction(notif.id, "accepted");
                              }}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-8 px-4"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleConnectionAction(notif.id, "declined");
                              }}
                            >
                              Decline
                            </Button>
                          </div>
                        )}
                        {action && (
                          <p className={`text-xs mt-1 font-medium ${action === "accepted" ? "text-green-600" : "text-gray-400"}`}>
                            {action === "accepted" ? "✓ Accepted" : "Declined"}
                          </p>
                        )}
                      </div>

                      {/* Unread dot */}
                      {!notif.read && (
                        <div className="shrink-0 mt-1">
                          <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
                        </div>
                      )}

                      {/* Dismiss button */}
                      <button
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-gray-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          dismissNotification(notif.id);
                        }}
                      >
                        <X className="h-3 w-3 text-gray-400" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
