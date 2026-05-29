import { io } from "socket.io-client";

let socket;

export const getSocket = () => {
  if (!socket) {
    const API_URL = process.env.NEXT_PUBLIC_API_URL 
      ? process.env.NEXT_PUBLIC_API_URL.replace("/api", "") 
      : "http://localhost:5000";
    
    socket = io(API_URL, {
      autoConnect: false,
    });
  }
  return socket;
};

export const connectSocket = (uid) => {
  const s = getSocket();
  if (!s.connected) {
    s.connect();
    s.emit("join", uid);
  }
};

export const disconnectSocket = () => {
  if (socket && socket.connected) {
    socket.disconnect();
  }
};
