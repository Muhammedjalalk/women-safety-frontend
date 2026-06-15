import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import socket from "../socket";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [sosLoading, setSosLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch alerts
  const fetchMyAlerts = async () => {
    try {
      const res = await API.get("/alerts/my");
      setAlerts(res.data.alerts || []);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    }
  };

  // Load alerts + socket listeners
  useEffect(() => {
    fetchMyAlerts();

    // Join user room
    socket.emit("join", "user");

    // Volunteer accepted alert
    socket.on("alertAccepted", (data) => {
      setMessage(data.message);
      fetchMyAlerts();
    });

    // Alert status updated
    socket.on("alertStatusUpdated", (data) => {
      setMessage(data.message);
      fetchMyAlerts();
    });

    return () => {
      socket.off("alertAccepted");
      socket.off("alertStatusUpdated");
    };
  }, []);

  // SOS Button
  const handleSOS = async () => {
    setSosLoading(true);
    setMessage("");
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          await API.post("/alerts", {
            lat: latitude,
            lng: longitude,
            address: "Live Location",
            description: "Emergency! Need immediate help!",
          });

          setMessage("🚨 SOS Alert sent! Help is on the way.");
          fetchMyAlerts();
        } catch (err) {
          setError(
            err.response?.data?.message || "Failed to send SOS alert"
          );
        } finally {
          setSosLoading(false);
        }
      },
      () => {
        setError("Location access denied. Please enable location.");
        setSosLoading(false);
      }
    );
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#f39c12";
      case "active":
        return "#27ae60";
      case "resolved":
        return "#2980b9";
      case "cancelled":
        return "#888";
      default:
        return "#333";
    }
  };

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <div style={styles.navLeft}>
          <span style={styles.navIcon}>🛡️</span>
          <span style={styles.navTitle}>Women Safety</span>
        </div>

        <div style={styles.navRight}>
          <span style={styles.navUser}>👤 {user?.name}</span>

          <Link to="/contacts" style={styles.navLink}>
            Contacts
          </Link>

          <Link to="/map" style={styles.navLink}>
            🗺️ Map
          </Link>

          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        {/* Welcome */}
        <div style={styles.welcome}>
          <h2 style={styles.welcomeText}>
            Welcome, {user?.name} 👋
          </h2>
          <p style={styles.welcomeSub}>
            Your safety is our priority
          </p>
        </div>

        {/* Messages */}
        {message && (
          <div style={styles.success}>
            {message}
          </div>
        )}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {/* SOS Button */}
        <div style={styles.sosContainer}>
          <button
            onClick={handleSOS}
            disabled={sosLoading}
            style={styles.sosButton}
          >
            {sosLoading ? "Sending..." : "🚨 SOS"}
          </button>

          <p style={styles.sosHint}>
            Tap SOS to instantly alert nearby volunteers
          </p>
        </div>

        {/* Alert History */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>
            My Alert History
          </h3>

          {alerts.length === 0 ? (
            <p style={styles.empty}>No alerts yet</p>
          ) : (
            alerts.map((alert) => (
              <div key={alert._id} style={styles.alertCard}>
                <div style={styles.alertTop}>
                  <span style={styles.alertDate}>
                    {new Date(
                      alert.createdAt
                    ).toLocaleString()}
                  </span>

                  <span
                    style={{
                      ...styles.alertStatus,
                      backgroundColor: getStatusColor(
                        alert.status
                      ),
                    }}
                  >
                    {alert.status}
                  </span>
                </div>

                <p style={styles.alertDesc}>
                  📍{" "}
                  {alert.location?.address ||
                    "Live Location"}
                </p>

                {alert.description && (
                  <p style={styles.alertDesc}>
                    {alert.description}
                  </p>
                )}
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
    backgroundColor: "#fff0f3",
  },
  navbar: {
    backgroundColor: "#c0392b",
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
  navIcon: {
    fontSize: "24px",
  },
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
  navLink: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "600",
  },
  logoutBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    color: "#fff",
    border: "none",
    padding: "6px 14px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  main: {
    maxWidth: "600px",
    margin: "0 auto",
    padding: "24px 16px",
  },
  welcome: {
    textAlign: "center",
    marginBottom: "24px",
  },
  welcomeText: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#333",
  },
  welcomeSub: {
    color: "#888",
    fontSize: "14px",
  },
  sosContainer: {
    textAlign: "center",
    marginBottom: "32px",
  },
  sosButton: {
    width: "180px",
    height: "180px",
    borderRadius: "50%",
    backgroundColor: "#c0392b",
    color: "#fff",
    fontSize: "28px",
    fontWeight: "700",
    border: "6px solid #e74c3c",
    cursor: "pointer",
    boxShadow: "0 0 30px rgba(192,57,43,0.5)",
  },
  sosHint: {
    color: "#888",
    fontSize: "13px",
    marginTop: "12px",
  },
  success: {
    backgroundColor: "#d4edda",
    color: "#155724",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "15px",
  },
  error: {
    backgroundColor: "#ffe0e0",
    color: "#c0392b",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "15px",
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  sectionTitle: {
    marginBottom: "16px",
  },
  empty: {
    textAlign: "center",
    color: "#888",
  },
  alertCard: {
    border: "1px solid #eee",
    borderRadius: "8px",
    padding: "12px",
    marginBottom: "12px",
  },
  alertTop: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "6px",
  },
  alertDate: {
    fontSize: "12px",
    color: "#888",
  },
  alertStatus: {
    color: "#fff",
    fontSize: "11px",
    padding: "4px 8px",
    borderRadius: "12px",
    textTransform: "capitalize",
  },
  alertDesc: {
    color: "#555",
    fontSize: "13px",
  },
};

export default Dashboard;