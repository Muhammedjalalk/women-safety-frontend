import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("alerts");
  const [alerts, setAlerts] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [safeZones, setSafeZones] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [zoneForm, setZoneForm] = useState({
    name: "",
    type: "police",
    lat: "",
    lng: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    if (activeTab === "alerts") fetchAlerts();
    if (activeTab === "volunteers") fetchVolunteers();
    if (activeTab === "safezones") fetchSafeZones();
  }, [activeTab]);

  const fetchAlerts = async () => {
    try {
      const res = await API.get("/alerts");
      setAlerts(res.data.alerts);
    } catch (err) {
      setError("Failed to fetch alerts");
    }
  };

  const fetchVolunteers = async () => {
    try {
      const res = await API.get("/volunteers");
      setVolunteers(res.data.volunteers);
    } catch (err) {
      setError("Failed to fetch volunteers");
    }
  };

  const fetchSafeZones = async () => {
    try {
      const res = await API.get("/safezones");
      setSafeZones(res.data.safeZones);
    } catch (err) {
      setError("Failed to fetch safe zones");
    }
  };

  const handleVerifyVolunteer = async (id) => {
    try {
      await API.put(`/volunteers/${id}/verify`);
      setMessage("Volunteer verified successfully");
      fetchVolunteers();
    } catch (err) {
      setError("Failed to verify volunteer");
    }
  };

  const handleDeleteSafeZone = async (id) => {
    if (!window.confirm("Delete this safe zone?")) return;
    try {
      await API.delete(`/safezones/${id}`);
      setMessage("Safe zone deleted");
      fetchSafeZones();
    } catch (err) {
      setError("Failed to delete safe zone");
    }
  };

  const handleZoneChange = (e) => {
    setZoneForm({ ...zoneForm, [e.target.name]: e.target.value });
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await API.post("/safezones", zoneForm);
      setMessage("Safe zone added successfully");
      setZoneForm({ name: "", type: "police", lat: "", lng: "", address: "", phone: "" });
      fetchSafeZones();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add safe zone");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getStatusColor = (status) => {
    if (status === "pending") return "#f39c12";
    if (status === "active") return "#27ae60";
    if (status === "resolved") return "#2980b9";
    if (status === "cancelled") return "#888";
    return "#333";
  };

  return (
    <div style={styles.container}>

      {/* Navbar */}
      <div style={styles.navbar}>
        <div style={styles.navLeft}>
          <span style={styles.navIcon}>🛡️</span>
          <span style={styles.navTitle}>Admin Dashboard</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.navUser}>👤 {user?.name}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {["alerts", "volunteers", "safezones"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.tab,
              backgroundColor: activeTab === tab ? "#c0392b" : "#fff",
              color: activeTab === tab ? "#fff" : "#333",
            }}
          >
            {tab === "alerts" && "🚨 Alerts"}
            {tab === "volunteers" && "👥 Volunteers"}
            {tab === "safezones" && "📍 Safe Zones"}
          </button>
        ))}
      </div>

      {/* Main */}
      <div style={styles.main}>

        {/* Messages */}
        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        {/* Alerts Tab */}
        {activeTab === "alerts" && (
          <div>
            <h3 style={styles.sectionTitle}>
              All Emergency Alerts ({alerts.length})
            </h3>
            {alerts.length === 0 ? (
              <p style={styles.empty}>No alerts found</p>
            ) : (
              alerts.map((alert) => (
                <div key={alert._id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <span style={styles.cardTime}>
                      🕐 {new Date(alert.createdAt).toLocaleString()}
                    </span>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: getStatusColor(alert.status)
                      }}
                    >
                      {alert.status}
                    </span>
                  </div>
                  <p style={styles.cardText}>
                    👤 {alert.userId?.name} — 📞 {alert.userId?.phone}
                  </p>
                  <p style={styles.cardText}>
                    📧 {alert.userId?.email}
                  </p>
                  <p style={styles.cardText}>
                    📍 {alert.location?.address} (Lat: {alert.location?.lat}, Lng: {alert.location?.lng})
                  </p>
                  {alert.responderId && (
                    <p style={styles.cardText}>
                      🚑 Responder: {alert.responderId?.name}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Volunteers Tab */}
        {activeTab === "volunteers" && (
          <div>
            <h3 style={styles.sectionTitle}>
              All Volunteers ({volunteers.length})
            </h3>
            {volunteers.length === 0 ? (
              <p style={styles.empty}>No volunteers found</p>
            ) : (
              volunteers.map((vol) => (
                <div key={vol._id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <span style={styles.cardName}>
                      👤 {vol.userId?.name}
                    </span>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: vol.isVerified ? "#27ae60" : "#f39c12"
                      }}
                    >
                      {vol.isVerified ? "Verified" : "Pending"}
                    </span>
                  </div>
                  <p style={styles.cardText}>📧 {vol.userId?.email}</p>
                  <p style={styles.cardText}>📞 {vol.userId?.phone}</p>
                  <p style={styles.cardText}>
                    🟢 Status: {vol.status}
                  </p>
                  {!vol.isVerified && (
                    <button
                      onClick={() => handleVerifyVolunteer(vol._id)}
                      style={styles.verifyBtn}
                    >
                      ✅ Verify Volunteer
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Safe Zones Tab */}
        {activeTab === "safezones" && (
          <div>
            <h3 style={styles.sectionTitle}>Safe Zones</h3>

            {/* Add Zone Form */}
            <div style={styles.formCard}>
              <h4 style={styles.formTitle}>Add New Safe Zone</h4>
              <form onSubmit={handleAddZone} style={styles.form}>
                <div style={styles.formRow}>
                  <div style={styles.field}>
                    <label style={styles.label}>Name</label>
                    <input
                      type="text"
                      name="name"
                      value={zoneForm.name}
                      onChange={handleZoneChange}
                      placeholder="e.g. City Police Station"
                      required
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.field}>
                    <label style={styles.label}>Type</label>
                    <select
                      name="type"
                      value={zoneForm.type}
                      onChange={handleZoneChange}
                      style={styles.input}
                    >
                      <option value="police">Police</option>
                      <option value="hospital">Hospital</option>
                      <option value="shelter">Shelter</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div style={styles.formRow}>
                  <div style={styles.field}>
                    <label style={styles.label}>Latitude</label>
                    <input
                      type="number"
                      name="lat"
                      value={zoneForm.lat}
                      onChange={handleZoneChange}
                      placeholder="e.g. 11.0168"
                      required
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.field}>
                    <label style={styles.label}>Longitude</label>
                    <input
                      type="number"
                      name="lng"
                      value={zoneForm.lng}
                      onChange={handleZoneChange}
                      placeholder="e.g. 76.9558"
                      required
                      style={styles.input}
                    />
                  </div>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Address</label>
                  <input
                    type="text"
                    name="address"
                    value={zoneForm.address}
                    onChange={handleZoneChange}
                    placeholder="Full address"
                    style={styles.input}
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={zoneForm.phone}
                    onChange={handleZoneChange}
                    placeholder="Contact number"
                    style={styles.input}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  style={styles.addBtn}
                >
                  {loading ? "Adding..." : "+ Add Safe Zone"}
                </button>
              </form>
            </div>

            {/* Safe Zones List */}
            {safeZones.length === 0 ? (
              <p style={styles.empty}>No safe zones added yet</p>
            ) : (
              safeZones.map((zone) => (
                <div key={zone._id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <span style={styles.cardName}>{zone.name}</span>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: "#2980b9"
                      }}
                    >
                      {zone.type}
                    </span>
                  </div>
                  <p style={styles.cardText}>📍 {zone.address}</p>
                  <p style={styles.cardText}>📞 {zone.phone}</p>
                  <p style={styles.cardText}>
                    🗺️ Lat: {zone.location?.lat}, Lng: {zone.location?.lng}
                  </p>
                  <button
                    onClick={() => handleDeleteSafeZone(zone._id)}
                    style={styles.deleteBtn}
                  >
                    🗑️ Delete
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f5f6fa",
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
  tabs: {
    display: "flex",
    gap: "2px",
    backgroundColor: "#eee",
    padding: "4px",
    margin: "0",
  },
  tab: {
    flex: 1,
    padding: "10px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
  main: {
    maxWidth: "800px",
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
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#333",
    margin: "0 0 16px",
  },
  empty: {
    color: "#888",
    fontSize: "14px",
    textAlign: "center",
    padding: "20px 0",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "16px",
    marginBottom: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  cardTime: {
    fontSize: "12px",
    color: "#888",
  },
  cardName: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#333",
  },
  badge: {
    fontSize: "11px",
    color: "#fff",
    padding: "3px 8px",
    borderRadius: "12px",
    fontWeight: "600",
  },
  cardText: {
    fontSize: "13px",
    color: "#555",
    margin: "0 0 4px",
  },
  verifyBtn: {
    marginTop: "10px",
    padding: "8px 16px",
    backgroundColor: "#27ae60",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
  deleteBtn: {
    marginTop: "10px",
    padding: "8px 16px",
    backgroundColor: "#e74c3c",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  formTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#333",
    margin: "0 0 14px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  formRow: {
    display: "flex",
    gap: "12px",
  },
  field: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#333",
  },
  input: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  addBtn: {
    padding: "12px",
    backgroundColor: "#c0392b",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
};

export default AdminDashboard;