"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { Bookmark, BookmarkCheck, Briefcase, FileText, Users, ArrowRight, Trash2 } from "lucide-react";
import Link from "next/link";

const SAVED_ITEMS = [
  {
    id: "s1",
    type: "job",
    title: "Senior Frontend Developer",
    subtitle: "TechCorp • San Francisco, CA",
    savedAt: "Saved 2 days ago",
    icon: Briefcase,
    color: "text-blue-600 bg-blue-50",
    link: "/jobs",
  },
  {
    id: "s2",
    type: "post",
    title: "10 React Performance Optimization Tips",
    subtitle: "Post by Sarah Johnson",
    savedAt: "Saved 3 days ago",
    icon: FileText,
    color: "text-green-600 bg-green-50",
    link: "/",
  },
  {
    id: "s3",
    type: "job",
    title: "Product Manager",
    subtitle: "StartupXYZ • New York, NY (Remote)",
    savedAt: "Saved 1 week ago",
    icon: Briefcase,
    color: "text-purple-600 bg-purple-50",
    link: "/jobs",
  },
  {
    id: "s4",
    type: "post",
    title: "How I Grew My Network to 5K Connections",
    subtitle: "Post by Michael Chen",
    savedAt: "Saved 1 week ago",
    icon: FileText,
    color: "text-orange-600 bg-orange-50",
    link: "/",
  },
];

export default function SavedPage() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(SAVED_ITEMS);
  const [filter, setFilter] = useState("all");

  const removeItem = (id) => {
    setSaved((prev) => prev.filter((item) => item.id !== id));
  };

  const filtered = saved.filter((item) => filter === "all" || item.type === filter);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Sign in to view saved items</h2>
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
        <h1 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Bookmark className="h-6 w-6" />
          Saved Items
        </h1>

        <div className="flex gap-2 mb-4">
          {["all", "job", "post"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                filter === f
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {f === "all" ? "All" : f === "job" ? "Jobs" : "Posts"}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-gray-400">
              <Bookmark className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p className="text-lg font-medium">No saved items</p>
              <p className="text-sm mt-1">Save jobs and posts to find them here</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {filtered.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 group">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.color}`}>
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={item.link}>
                        <h4 className="font-medium text-gray-900 text-sm hover:text-blue-600 cursor-pointer">{item.title}</h4>
                      </Link>
                      <p className="text-xs text-gray-500">{item.subtitle}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{item.savedAt}</p>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
