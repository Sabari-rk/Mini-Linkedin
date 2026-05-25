"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  Settings,
  Bell,
  Lock,
  Eye,
  User,
  Mail,
  Smartphone,
  Globe,
  Shield,
  Trash2,
  ChevronRight,
  Check,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";

const SETTINGS_SECTIONS = [
  {
    key: "account",
    label: "Account preferences",
    icon: User,
    color: "text-blue-600",
    items: [
      { key: "email", label: "Email address", description: "Manage your email settings", type: "link" },
      { key: "password", label: "Password", description: "Change your password", type: "link" },
      { key: "language", label: "Language", description: "English (US)", type: "select", options: ["English (US)", "Hindi", "Tamil", "French", "Spanish"] },
      { key: "timezone", label: "Time zone", description: "Auto-detect from browser", type: "toggle" },
    ],
  },
  {
    key: "privacy",
    label: "Privacy & safety",
    icon: Lock,
    color: "text-purple-600",
    items: [
      { key: "profile_visibility", label: "Profile visibility", description: "Public", type: "select", options: ["Public", "Connections only", "Private"] },
      { key: "connection_requests", label: "Who can send you connections", description: "Everyone", type: "select", options: ["Everyone", "Connections of connections", "No one"] },
      { key: "activity_visibility", label: "Activity broadcast", description: "Let others know when you update your profile", type: "toggle", value: true },
      { key: "blocked", label: "Blocking and hiding", description: "Manage blocked users", type: "link" },
    ],
  },
  {
    key: "notifications",
    label: "Notifications",
    icon: Bell,
    color: "text-orange-600",
    items: [
      { key: "email_notifs", label: "Email notifications", description: "Receive updates via email", type: "toggle", value: true },
      { key: "push_notifs", label: "Push notifications", description: "Get browser notifications", type: "toggle", value: true },
      { key: "connection_notifs", label: "Connection requests", description: "Notify on new connection requests", type: "toggle", value: true },
      { key: "message_notifs", label: "Messages", description: "Notify on new messages", type: "toggle", value: true },
      { key: "post_notifs", label: "Post interactions", description: "Likes, comments on your posts", type: "toggle", value: false },
    ],
  },
  {
    key: "display",
    label: "Display preferences",
    icon: Eye,
    color: "text-green-600",
    items: [
      { key: "dark_mode", label: "Dark mode", description: "Toggle dark theme", type: "toggle", value: false },
      { key: "sound", label: "Sound effects", description: "Play sounds for notifications", type: "toggle", value: false },
      { key: "autoplay", label: "Autoplay videos", description: "Autoplay videos in feed", type: "toggle", value: true },
    ],
  },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState("account");
  const [settings, setSettings] = useState({
    activity_visibility: true,
    email_notifs: true,
    push_notifs: true,
    connection_notifs: true,
    message_notifs: true,
    post_notifs: false,
    dark_mode: false,
    sound: false,
    autoplay: true,
    timezone: true,
    profile_visibility: "Public",
    connection_requests: "Everyone",
    language: "English (US)",
  });
  const [saved, setSaved] = useState(false);

  const handleToggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelect = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const currentSection = SETTINGS_SECTIONS.find((s) => s.key === activeSection);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Sign in to access settings</h2>
          <Link href="/auth/login">
            <Button className="bg-blue-600 text-white mt-4">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pt-4">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Settings</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Sidebar */}
          <div className="md:col-span-1">
            <Card>
              <CardContent className="p-2">
                {SETTINGS_SECTIONS.map((section) => (
                  <button
                    key={section.key}
                    onClick={() => setActiveSection(section.key)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors ${
                      activeSection === section.key
                        ? "bg-blue-50 text-blue-700 font-medium"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <section.icon className={`h-4 w-4 ${activeSection === section.key ? section.color : "text-gray-400"}`} />
                    {section.label}
                  </button>
                ))}
                <div className="border-t mt-2 pt-2">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Content */}
          <div className="md:col-span-3">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    {currentSection && <currentSection.icon className={`h-5 w-5 ${currentSection.color}`} />}
                    {currentSection?.label}
                  </h2>
                  <Button
                    size="sm"
                    className={`text-white transition-colors ${saved ? "bg-green-600" : "bg-blue-600"}`}
                    onClick={handleSave}
                  >
                    {saved ? (
                      <><Check className="h-4 w-4 mr-1" /> Saved</>
                    ) : (
                      "Save changes"
                    )}
                  </Button>
                </div>

                <div className="space-y-1">
                  {currentSection?.items.map((item, idx) => (
                    <div
                      key={item.key}
                      className={`flex items-center justify-between py-4 ${idx < currentSection.items.length - 1 ? "border-b border-gray-100" : ""}`}
                    >
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{item.label}</h4>
                        <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                      </div>

                      {item.type === "toggle" && (
                        <button
                          onClick={() => handleToggle(item.key)}
                          className={`relative w-11 h-6 rounded-full transition-colors ${
                            settings[item.key] ? "bg-blue-600" : "bg-gray-200"
                          }`}
                        >
                          <div className={`absolute w-4 h-4 bg-white rounded-full top-1 transition-all shadow-sm ${
                            settings[item.key] ? "left-6" : "left-1"
                          }`} />
                        </button>
                      )}

                      {item.type === "select" && (
                        <select
                          className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={settings[item.key] || item.description}
                          onChange={(e) => handleSelect(item.key, e.target.value)}
                        >
                          {item.options?.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}

                      {item.type === "link" && (
                        <button className="flex items-center gap-1 text-sm text-blue-600 hover:underline">
                          Edit
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {activeSection === "account" && (
                  <div className="mt-6 pt-6 border-t">
                    <h4 className="text-sm font-semibold text-red-600 mb-3">Danger Zone</h4>
                    <Button variant="outline" size="sm" className="text-red-600 border-red-300 hover:bg-red-50">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Close Account
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
