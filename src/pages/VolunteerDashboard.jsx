import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const VolunteerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [status, setStatus] = useState("available");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNearbyAlerts();
  }, []);

  const fetchNearbyAlerts = async () => {
    try {
      const res = await API.get("/alerts/nearby");
      setAlerts(res.data.alerts);
    } catch (err) {
      setError("Failed to fetch alerts");
    }
  };

  const handleAccept = async (id) => {
    try {
      await API.put(`/alerts/${id}/accept`);
      setMessage("Alert accepted! Please respond immediately.");
      fetchNearbyAlerts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to accept alert");
    }
  };

  const handleResolve = async (id) => {
    try {
      await API.put(`/alerts/${id}/status`, { status: "resolved" });
      setMessage("Alert marked as resolved.");
      fetchNearbyAlerts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resolve alert");
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    setLoading(true);
    try {
      await API.put("/volunteers/status", { status: newStatus });
      setStatus(newStatus);
      setMessage(`Status updated to ${newStatus}`);
    } catch (err) {
      setError("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLocation = () => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          await API.put("/volunteers/location", {
            lat: latitude,
            lng: longitude,
            address: "Current Location"
          });
          setMessage("Location updated successfully");
        } catch (err) {
          setError("Failed to update location");
        }
      },
      () => setError("Location access denied")
    );
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getStatusColor = (status) => {
    if (status === "pending") return "#f39c12";
    if (status === "active") return "#27ae60";
    if (status === "resolved") return "#2980b9";
    return "#888";
  };

  return (
    <div style={styles.container}>

      {/* Navbar */}
      <div style={styles.navbar}>
        <div style={styles.navLeft}>
          <span style={styles.navIcon}>🛡️</span>
          <span style={styles.navTitle}>Volunteer Dashboard</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.navUser}>👤 {user?.name}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={styles.main}>

        {/* Messages */}
        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        {/* Volunteer Controls */}
        <div style={styles.controlCard}>
          <h3 style={styles.cardTitle}>My Status</h3>

          <div style={styles.statusButtons}>
            {["available", "busy", "offline"].map((s) => (
              <button
                key={s}
                onClick={() => handleStatusUpdate(s)}
                disabled={loading}
                style={{
                  ...styles.statusBtn,
                  backgroundColor: status === s ? "#c0392b" : "#eee",
                  color: status === s ? "#fff" : "#333",
                }}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          <button
            onClick={handleUpdateLocation}
            style={styles.locationBtn}
          >
            📍 Update My Location
          </button>
        </div>

        {/* Nearby Alerts */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Nearby Emergency Alerts</h3>
            <button
              onClick={fetchNearbyAlerts}
              style={styles.refreshBtn}
            >
              🔄 Refresh
            </button>
          </div>

          {alerts.length === 0 ? (
            <p style={styles.empty}>No pending alerts nearby</p>
          ) : (
            alerts.map((alert) => (
              <div key={alert._id} style={styles.alertCard}>
                <div style={styles.alertTop}>
                  <span style={styles.alertTime}>
                    🕐 {new Date(alert.createdAt).toLocaleString()}
                  </span>
                  <span
                    style={{
                      ...styles.alertBadge,
                      backgroundColor: getStatusColor(alert.status)
                    }}
                  >
                    {alert.status}
                  </span>
                </div>

                <p style={styles.alertUser}>
                  👤 {alert.userId?.name} — 📞 {alert.userId?.phone}
                </p>
                <p style={styles.alertLocation}>
                  📍 {alert.location?.address || "Live Location"}
                </p>
                <p style={styles.alertLocation}>
                  🗺️ Lat: {alert.location?.lat}, Lng: {alert.location?.lng}
                </p>

                <div style={styles.alertActions}>
                  {alert.status === "pending" && (
                    <button
                      onClick={() => handleAccept(alert._id)}
                      style={styles.acceptBtn}
                    >
                      ✅ Accept Alert
                    </button>
                  )}
                  {alert.status === "active" && (
                    <button
                      onClick={() => handleResolve(alert._id)}
                      style={styles.resolveBtn}
                    >
                      ✔️ Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f0f4ff",
  },
  navbar: {
    backgroundColor: "#2c3e50",
    padding: "14px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  navLeft: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  navIcon: { fontSize: "24px" },
  navTitle: {
    color: "#fff",
    fontSize: "18px",
    fontWeight: "700",
  },
  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  navUser: {
    color: "#fff",
    fontSize: "14px",
  },
  logoutBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    color: "#fff",
    border: "none",
    padding: "6px 14px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
  },
  main: {
    maxWidth: "700px",
    margin: "0 auto",
    padding: "24px 16px",
  },
  success: {
    backgroundColor: "#d4edda",
    color: "#155724",
    padding: "10px 14px",
    borderRadius: "8px",
    marginBottom: "16px",
    fontSize: "14px",
  },
  error: {
    backgroundColor: "#ffe0e0",
    color: "#c0392b",
    padding: "10px 14px",
    borderRadius: "8px",
    marginBottom: "16px",
    fontSize: "14px",
  },
  controlCard: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  cardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#333",
    margin: "0 0 14px",
  },
  statusButtons: {
    display: "flex",
    gap: "10px",
    marginBottom: "14px",
  },
  statusBtn: {
    flex: 1,
    padding: "10px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
  locationBtn: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#333",
    margin: 0,
  },
  refreshBtn: {
    backgroundColor: "#eee",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
  },
  empty: {
    color: "#888",
    fontSize: "14px",
    textAlign: "center",
    padding: "20px 0",
  },
  alertCard: {
    border: "1px solid #eee",
    borderRadius: "10px",
    padding: "14px",
    marginBottom: "12px",
  },
  alertTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  alertTime: {
    fontSize: "12px",
    color: "#888",
  },
  alertBadge: {
    fontSize: "11px",
    color: "#fff",
    padding: "3px 8px",
    borderRadius: "12px",
    fontWeight: "600",
  },
  alertUser: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#333",
    margin: "0 0 4px",
  },
  alertLocation: {
    fontSize: "13px",
    color: "#555",
    margin: "0 0 4px",
  },
  alertActions: {
    marginTop: "10px",
    display: "flex",
    gap: "10px",
  },
  acceptBtn: {
    padding: "8px 16px",
    backgroundColor: "#27ae60",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
  resolveBtn: {
    padding: "8px 16px",
    backgroundColor: "#2980b9",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
};

export default VolunteerDashboard;