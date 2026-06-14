import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom icons
const sosIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const safeIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const userIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const MapView = () => {
  const { user } = useAuth();

  const [userLocation, setUserLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [safeZones, setSafeZones] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserLocation();
    fetchAlerts();
    fetchSafeZones();
  }, []);

  const getUserLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLoading(false);
      },
      () => {
        // Default to Malappuram if location denied
        setUserLocation({ lat: 11.0168, lng: 76.9558 });
        setLoading(false);
        setError("Location access denied. Showing default location.");
      }
    );
  };

  const fetchAlerts = async () => {
    try {
      const res = await API.get("/alerts/my");
      setAlerts(res.data.alerts);
    } catch (err) {
      console.error("Failed to fetch alerts");
    }
  };

  const fetchSafeZones = async () => {
    try {
      const res = await API.get("/safezones");
      setSafeZones(res.data.safeZones);
    } catch (err) {
      console.error("Failed to fetch safe zones");
    }
  };

  return (
    <div style={styles.container}>

      {/* Navbar */}
      <div style={styles.navbar}>
        <div style={styles.navLeft}>
          <span style={styles.navIcon}>🛡️</span>
          <span style={styles.navTitle}>Safety Map</span>
        </div>
        <div style={styles.navRight}>
          <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
          <Link to="/contacts" style={styles.navLink}>Contacts</Link>
        </div>
      </div>

      {/* Legend */}
      <div style={styles.legend}>
        <span style={styles.legendItem}>🔵 You</span>
        <span style={styles.legendItem}>🔴 SOS Alert</span>
        <span style={styles.legendItem}>🟢 Safe Zone</span>
      </div>

      {/* Error */}
      {error && <div style={styles.error}>{error}</div>}

      {/* Map */}
      {loading ? (
        <div style={styles.loadingBox}>
          <p>📍 Getting your location...</p>
        </div>
      ) : (
        <MapContainer
          center={[userLocation.lat, userLocation.lng]}
          zoom={13}
          style={styles.map}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* User Location */}
          {userLocation && (
            <>
              <Marker
                position={[userLocation.lat, userLocation.lng]}
                icon={userIcon}
              >
                <Popup>
                  <strong>📍 Your Location</strong><br />
                  {user?.name}
                </Popup>
              </Marker>
              <Circle
                center={[userLocation.lat, userLocation.lng]}
                radius={500}
                pathOptions={{ color: "#2980b9", fillOpacity: 0.1 }}
              />
            </>
          )}

          {/* SOS Alerts */}
          {alerts
            .filter((a) => a.status !== "resolved" && a.location?.lat)
            .map((alert) => (
              <Marker
                key={alert._id}
                position={[alert.location.lat, alert.location.lng]}
                icon={sosIcon}
              >
                <Popup>
                  <strong>🚨 SOS Alert</strong><br />
                  Status: {alert.status}<br />
                  {alert.description}<br />
                  {new Date(alert.createdAt).toLocaleString()}
                </Popup>
              </Marker>
            ))}

          {/* Safe Zones */}
          {safeZones
            .filter((z) => z.location?.lat)
            .map((zone) => (
              <Marker
                key={zone._id}
                position={[zone.location.lat, zone.location.lng]}
                icon={safeIcon}
              >
                <Popup>
                  <strong>
                    {zone.type === "police" && "👮 "}
                    {zone.type === "hospital" && "🏥 "}
                    {zone.type === "shelter" && "🏠 "}
                    {zone.name}
                  </strong><br />
                  📍 {zone.address}<br />
                  📞 {zone.phone}
                </Popup>
              </Marker>
            ))}
        </MapContainer>
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#fff0f3",
    display: "flex",
    flexDirection: "column",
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
  navLink: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "600",
  },
  legend: {
    display: "flex",
    gap: "20px",
    padding: "10px 24px",
    backgroundColor: "#fff",
    borderBottom: "1px solid #eee",
  },
  legendItem: {
    fontSize: "13px",
    color: "#333",
    fontWeight: "600",
  },
  error: {
    backgroundColor: "#ffe0e0",
    color: "#c0392b",
    padding: "10px 24px",
    fontSize: "14px",
  },
  loadingBox: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    color: "#888",
  },
  map: {
    flex: 1,
    height: "calc(100vh - 120px)",
    width: "100%",
  },
};

export default MapView;