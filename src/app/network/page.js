"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  Users,
  UserPlus,
  UserCheck,
  Search,
  Building,
  MapPin,
  Briefcase,
  MessageSquare,
  X,
  Check,
  Globe,
  Filter,
} from "lucide-react";
import Link from "next/link";

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const SUGGESTED_PEOPLE = [
  {
    id: "sp1",
    name: "Sarah Johnson",
    headline: "Senior Frontend Developer at TechCorp",
    location: "San Francisco, CA",
    mutual: 12,
    skills: ["React", "TypeScript", "Node.js"],
    color: "from-blue-500 to-blue-700",
  },
  {
    id: "sp2",
    name: "Michael Chen",
    headline: "Product Manager at StartupXYZ",
    location: "New York, NY",
    mutual: 8,
    skills: ["Product Strategy", "Agile", "UX"],
    color: "from-purple-500 to-purple-700",
  },
  {
    id: "sp3",
    name: "Emily Davis",
    headline: "UX Designer at DesignStudio",
    location: "Austin, TX",
    mutual: 15,
    skills: ["Figma", "UI/UX", "Prototyping"],
    color: "from-pink-500 to-pink-700",
  },
  {
    id: "sp4",
    name: "James Wilson",
    headline: "CTO at Innovate Inc.",
    location: "Seattle, WA",
    mutual: 6,
    skills: ["Leadership", "Cloud", "Architecture"],
    color: "from-green-500 to-green-700",
  },
  {
    id: "sp5",
    name: "Priya Sharma",
    headline: "Data Scientist at Analytics Corp",
    location: "Boston, MA",
    mutual: 10,
    skills: ["Python", "ML", "Data Analysis"],
    color: "from-orange-500 to-orange-700",
  },
  {
    id: "sp6",
    name: "Alex Martinez",
    headline: "Full Stack Developer at WebAgency",
    location: "Miami, FL",
    mutual: 3,
    skills: ["React", "Python", "AWS"],
    color: "from-teal-500 to-teal-700",
  },
  {
    id: "sp7",
    name: "Jordan Lee",
    headline: "Marketing Manager at BrandCo",
    location: "Chicago, IL",
    mutual: 7,
    skills: ["SEO", "Content Strategy", "Analytics"],
    color: "from-indigo-500 to-indigo-700",
  },
  {
    id: "sp8",
    name: "Rachel Green",
    headline: "DevOps Engineer at CloudSystems",
    location: "Denver, CO",
    mutual: 4,
    skills: ["Docker", "Kubernetes", "CI/CD"],
    color: "from-red-500 to-red-700",
  },
];

const CONNECTION_REQUESTS = [
  {
    id: "cr1",
    name: "David Kim",
    headline: "Software Engineer at BigTech",
    location: "Los Angeles, CA",
    mutual: 5,
    color: "from-blue-600 to-blue-800",
    note: "Hi! I came across your profile and would love to connect.",
  },
  {
    id: "cr2",
    name: "Lisa Park",
    headline: "Business Analyst at Consulting Inc.",
    location: "Philadelphia, PA",
    mutual: 9,
    color: "from-violet-500 to-violet-700",
    note: "We met at the Tech Summit last month. Would love to stay connected!",
  },
];

const MY_CONNECTIONS = [
  { id: "mc1", name: "Tom Anderson", headline: "Engineering Lead at Meta", mutual: 20, color: "from-blue-500 to-blue-600" },
  { id: "mc2", name: "Nina Patel", headline: "Product Designer at Airbnb", mutual: 14, color: "from-rose-500 to-rose-600" },
  { id: "mc3", name: "Carlos Ruiz", headline: "Backend Engineer at Stripe", mutual: 8, color: "from-emerald-500 to-emerald-600" },
  { id: "mc4", name: "Amy Zhang", headline: "ML Engineer at Google", mutual: 11, color: "from-amber-500 to-amber-600" },
];

export default function NetworkPage() {
  const { user } = useAuth();
  const [connectionStates, setConnectionStates] = useState({});
  const [requestActions, setRequestActions] = useState({});
  const [activeTab, setActiveTab] = useState("suggestions");
  const [searchQuery, setSearchQuery] = useState("");

  const handleConnect = (personId) => {
    setConnectionStates((prev) => ({
      ...prev,
      [personId]: prev[personId] === "connected" ? undefined : prev[personId] === "pending" ? undefined : "pending",
    }));
  };

  const handleRequest = (reqId, action) => {
    setRequestActions((prev) => ({ ...prev, [reqId]: action }));
  };

  const filteredSuggestions = SUGGESTED_PEOPLE.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.headline.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Sign in to view your network</h2>
          <Link href="/auth/login">
            <Button className="bg-blue-600 text-white mt-4">Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pt-4">
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-3">
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Manage my network</h3>
                <div className="space-y-1">
                  {[
                    { label: "Connections", count: MY_CONNECTIONS.length, tab: "connections" },
                    { label: "Following & Followers", count: 28, tab: "following" },
                    { label: "People I Follow", count: 14, tab: "following" },
                    { label: "Pages", count: 6, tab: "pages" },
                    { label: "Events", count: 3, tab: "events" },
                    { label: "Groups", count: 4, tab: "groups" },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setActiveTab(item.tab)}
                      className={`w-full flex items-center justify-between px-2 py-2 rounded-md text-sm transition-colors ${
                        activeTab === item.tab ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-semibold">{item.count}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Add connections
                </h3>
                <div className="space-y-2 text-sm">
                  {["Upload contacts", "Import from Gmail", "Find alumni"].map((item) => (
                    <button key={item} className="w-full text-left text-blue-600 hover:underline py-1">
                      {item}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main content */}
          <div className="lg:col-span-3 space-y-4">
            {/* Pending Invitations */}
            {CONNECTION_REQUESTS.filter((r) => !requestActions[r.id]).length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">
                      Invitations ({CONNECTION_REQUESTS.filter((r) => !requestActions[r.id]).length})
                    </h3>
                    <button className="text-sm text-blue-600 hover:underline">See all</button>
                  </div>
                  <div className="space-y-4">
                    {CONNECTION_REQUESTS.map((req) => {
                      if (requestActions[req.id]) return null;
                      return (
                        <div key={req.id} className="flex items-start gap-3">
                          <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${req.color} flex items-center justify-center text-white font-semibold text-lg shrink-0`}>
                            {getInitials(req.name)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 text-sm">{req.name}</h4>
                            <p className="text-xs text-gray-500 mb-1">{req.headline}</p>
                            <p className="text-xs text-gray-400 mb-1">{req.mutual} mutual connections</p>
                            {req.note && (
                              <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded mb-2 italic">"{req.note}"</p>
                            )}
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 px-4 text-xs border-gray-300"
                                onClick={() => handleRequest(req.id, "declined")}
                              >
                                Ignore
                              </Button>
                              <Button
                                size="sm"
                                className="h-8 px-4 text-xs bg-blue-600 text-white"
                                onClick={() => handleRequest(req.id, "accepted")}
                              >
                                Accept
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 bg-white rounded-t-xl px-4 pt-4">
              {["suggestions", "connections"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 px-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                    activeTab === tab
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab === "suggestions" ? "People you may know" : "My Connections"}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="bg-white px-4 pb-3 -mt-4 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Search people..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* People grid */}
            {activeTab === "suggestions" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredSuggestions.map((person) => {
                  const state = connectionStates[person.id];
                  return (
                    <Card key={person.id} className="overflow-hidden hover:shadow-md transition-shadow">
                      {/* Cover */}
                      <div className={`h-16 bg-gradient-to-r ${person.color} opacity-60`} />
                      <CardContent className="p-4 -mt-8">
                        <div className="flex items-start justify-between mb-3">
                          <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${person.color} flex items-center justify-center text-white font-semibold text-lg border-4 border-white shadow-md`}>
                            {getInitials(person.name)}
                          </div>
                          <button
                            className="mt-8 text-gray-400 hover:text-gray-600"
                            onClick={() => {
                              const newStates = { ...connectionStates };
                              delete newStates[person.id];
                              // Actually dismiss
                            }}
                          >
                          </button>
                        </div>
                        <h4 className="font-semibold text-gray-900 text-sm">{person.name}</h4>
                        <p className="text-xs text-gray-500 mb-1 line-clamp-2">{person.headline}</p>
                        <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
                          <MapPin className="h-3 w-3" />
                          {person.location}
                        </div>
                        <p className="text-xs text-gray-400 mb-3">{person.mutual} mutual connections</p>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {person.skills.map((skill) => (
                            <span key={skill} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full">
                              {skill}
                            </span>
                          ))}
                        </div>
                        <Button
                          size="sm"
                          variant={state === "pending" ? "default" : "outline"}
                          className={`w-full h-9 text-sm ${
                            state === "pending"
                              ? "bg-gray-100 text-gray-600 border-gray-300"
                              : "border-blue-600 text-blue-600 hover:bg-blue-50"
                          }`}
                          onClick={() => handleConnect(person.id)}
                        >
                          {state === "pending" ? (
                            <>
                              <Check className="h-4 w-4 mr-1" />
                              Pending
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-4 w-4 mr-1" />
                              Connect
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            {activeTab === "connections" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {MY_CONNECTIONS.map((person) => (
                  <Card key={person.id} className="overflow-hidden hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${person.color} flex items-center justify-center text-white font-semibold shrink-0`}>
                          {getInitials(person.name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 text-sm">{person.name}</h4>
                          <p className="text-xs text-gray-500 truncate">{person.headline}</p>
                          <p className="text-xs text-gray-400">{person.mutual} mutual</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Link href="/messages" className="flex-1">
                          <Button size="sm" variant="outline" className="w-full h-8 text-xs">
                            <MessageSquare className="h-3 w-3 mr-1" />
                            Message
                          </Button>
                        </Link>
                        <Button size="sm" variant="ghost" className="h-8 text-xs text-gray-500">
                          <UserCheck className="h-3 w-3 mr-1" />
                          Connected
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
