// frontend/src/hooks/useSocket.js
import { useEffect } from "react";
import { io } from "socket.io-client";
import { useDispatch } from "react-redux";
import { socketUpdateSession } from "../features/sessions/sessionSlice";

const useSocket = (user) => {
  const dispatch = useDispatch();

  useEffect(() => {
    // ❌ Prevent invalid connection
    if (!user || (!user._id && !user.id)) return;

    const socket = io("http://localhost:5000", {
      query: {
        userId: user._id || user.id, // ✅ VERY IMPORTANT
      },
      transports: ["websocket"], // ✅ prevents polling issues
    });

    // ✅ CONNECT
    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
    });

    // ❌ DISCONNECT
    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
    });

    // ✅ RECEIVE SESSION UPDATES
    socket.on("session-update", (data) => {
      console.log("📡 Socket data received:", data);
      dispatch(socketUpdateSession(data));
    });

    // CLEANUP
    return () => {
      socket.disconnect();
    };
  }, [user, dispatch]);
};

export default useSocket;
