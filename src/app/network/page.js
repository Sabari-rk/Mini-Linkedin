"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  Users,
  UserPlus,
  UserCheck,
  Search,
  Globe,
  MapPin,
  Check,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { getSocket, connectSocket } from "@/lib/socket";

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function NetworkPage() {
  const { user } = useAuth();
  const [connections, setConnections] = useState([]);
  const [requests, setRequests] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [connectionStates, setConnectionStates] = useState({});
  const [requestActions, setRequestActions] = useState({});
  const [activeTab, setActiveTab] = useState("suggestions");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchConnections = async () => {
    if (!user) return;
    try {
      const response = await fetchWithAuth(`/api/users/${user.uid}/connections`);
      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
        
        // Fetch detailed info for requests
        if (data.connectionRequests && data.connectionRequests.length > 0) {
          const requestsPromises = data.connectionRequests.map(id => 
            fetchWithAuth(`/api/users/${id}`).then(res => res.json())
          );
          const requestsData = await Promise.all(requestsPromises);
          setRequests(requestsData);
        } else {
          setRequests([]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch connections:", error);
    }
  };

  const fetchSuggestions = async () => {
    if (!user) return;
    try {
      // Just fetch all users for now as suggestions
      const response = await fetchWithAuth("/api/users");
      if (response.ok) {
        const allUsers = await response.json();
        // Filter out self and existing connections
        const s = allUsers.filter(u => 
          u.firebaseUid !== user.uid && 
          !connections.some(c => c.firebaseUid === u.firebaseUid) &&
          !requests.some(r => r.firebaseUid === u.firebaseUid)
        );
        setSuggestions(s);
      }
    } catch (error) {
      console.error("Failed to fetch suggestions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setLoading(true);
      fetchConnections().then(fetchSuggestions);
    }
  }, [user]);

  // Real-time connections
  useEffect(() => {
    if (!user) return;
    
    connectSocket(user.uid);
    const socket = getSocket();

    const handleNewRequest = () => {
      fetchConnections();
    };

    const handleAccepted = () => {
      fetchConnections();
    };

    socket.on("new_connection_request", handleNewRequest);
    socket.on("connection_accepted", handleAccepted);

    return () => {
      socket.off("new_connection_request", handleNewRequest);
      socket.off("connection_accepted", handleAccepted);
    };
  }, [user]);

  const handleConnect = async (personId) => {
    setConnectionStates((prev) => ({ ...prev, [personId]: "pending" }));
    try {
      const res = await fetchWithAuth(`/api/users/${personId}/connect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromUid: user.uid }),
      });
      if (!res.ok) throw new Error("Failed to connect");
    } catch (error) {
      console.error("Error sending connection request:", error);
      setConnectionStates((prev) => {
        const ns = { ...prev };
        delete ns[personId];
        return ns;
      });
    }
  };

  const handleRequest = async (reqId, action) => {
    setRequestActions((prev) => ({ ...prev, [reqId]: action }));
    try {
      const res = await fetchWithAuth(`/api/users/${user.uid}/connection-response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromUid: reqId, accept: action === "accepted" }),
      });
      if (res.ok) {
        fetchConnections();
      } else {
        throw new Error("Failed to respond");
      }
    } catch (error) {
      console.error("Error responding to request:", error);
      setRequestActions((prev) => {
        const ns = { ...prev };
        delete ns[reqId];
        return ns;
      });
    }
  };

  const filteredSuggestions = suggestions.filter((p) =>
    (p.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.headline || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredConnections = connections.filter((p) =>
    (p.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.headline || "").toLowerCase().includes(searchQuery.toLowerCase())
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
                    { label: "Connections", count: connections.length, tab: "connections" },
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
            {requests.filter((r) => !requestActions[r.firebaseUid]).length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">
                      Invitations ({requests.filter((r) => !requestActions[r.firebaseUid]).length})
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {requests.map((req) => {
                      if (requestActions[req.firebaseUid]) return null;
                      return (
                        <div key={req.firebaseUid} className="flex items-start gap-3">
                          <div className={`w-14 h-14 rounded-full flex items-center justify-center bg-blue-600 text-white font-semibold text-lg shrink-0`}>
                            {getInitials(req.name)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 text-sm">{req.name}</h4>
                            <p className="text-xs text-gray-500 mb-1">{req.headline}</p>
                            <div className="flex gap-2 mt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 px-4 text-xs border-gray-300"
                                onClick={() => handleRequest(req.firebaseUid, "declined")}
                              >
                                Ignore
                              </Button>
                              <Button
                                size="sm"
                                className="h-8 px-4 text-xs bg-blue-600 text-white"
                                onClick={() => handleRequest(req.firebaseUid, "accepted")}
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

            {loading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : (
              <>
                {/* People grid */}
                {activeTab === "suggestions" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredSuggestions.length > 0 ? filteredSuggestions.map((person) => {
                      const state = connectionStates[person.firebaseUid];
                      return (
                        <Card key={person.firebaseUid} className="overflow-hidden hover:shadow-md transition-shadow">
                          {/* Cover */}
                          <div className={`h-16 bg-gradient-to-r from-blue-500 to-blue-700 opacity-60`} />
                          <CardContent className="p-4 -mt-8">
                            <div className="flex items-start justify-between mb-3">
                              {person.profilePicture ? (
                                <img src={person.profilePicture} className="w-14 h-14 rounded-full object-cover border-4 border-white shadow-md" />
                              ) : (
                                <div className={`w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-lg border-4 border-white shadow-md`}>
                                  {getInitials(person.name)}
                                </div>
                              )}
                            </div>
                            <h4 className="font-semibold text-gray-900 text-sm">{person.name}</h4>
                            <p className="text-xs text-gray-500 mb-1 line-clamp-2">{person.headline || "Professional"}</p>
                            <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                              <MapPin className="h-3 w-3" />
                              {person.location || "Global"}
                            </div>
                            <Button
                              size="sm"
                              variant={state === "pending" ? "default" : "outline"}
                              className={`w-full h-9 text-sm ${
                                state === "pending"
                                  ? "bg-gray-100 text-gray-600 border-gray-300"
                                  : "border-blue-600 text-blue-600 hover:bg-blue-50"
                              }`}
                              onClick={() => handleConnect(person.firebaseUid)}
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
                    }) : (
                      <p className="col-span-2 text-center text-gray-500 py-8">No more suggestions available.</p>
                    )}
                  </div>
                )}

                {activeTab === "connections" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredConnections.length > 0 ? filteredConnections.map((person) => (
                      <Card key={person.firebaseUid} className="overflow-hidden hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            {person.profilePicture ? (
                              <img src={person.profilePicture} className="w-12 h-12 rounded-full object-cover shrink-0" />
                            ) : (
                              <div className={`w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold shrink-0`}>
                                {getInitials(person.name)}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-gray-900 text-sm">{person.name}</h4>
                              <p className="text-xs text-gray-500 truncate">{person.headline}</p>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <Link href="/messages" className="flex-1">
                              <Button size="sm" variant="outline" className="w-full h-8 text-xs">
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
                    )) : (
                      <p className="col-span-2 text-center text-gray-500 py-8">No connections found.</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
