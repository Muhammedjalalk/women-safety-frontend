import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import socket from "../socket"; // ✅ add this

const VolunteerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [status, setStatus] = useState("available");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(""); // ✅ add this

  useEffect(() => {
    fetchNearbyAlerts();

    // ✅ Join volunteer room
    socket.emit("join", "volunteer");

    // ✅ Listen for new SOS alerts
    socket.on("newAlert", (data) => {
      setNotification(data.message);
      fetchNearbyAlerts(); // auto refresh alerts list
      setTimeout(() => setNotification(""), 5000);
    });

    return () => {
      socket.off("newAlert");
    };
  }, []);

  // ... rest of your existing code stays same

  return (
    <div style={styles.container}>
      {/* ✅ Real-time Notification Banner */}
      {notification && (
        <div style={styles.notification}>
          {notification}
        </div>
      )}

      {/* rest of your existing JSX */}