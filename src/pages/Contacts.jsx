import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";

const Contacts = () => {
  const navigate = useNavigate();

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editContact, setEditContact] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    relationship: "",
  });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await API.get("/contacts");
      setContacts(res.data.contacts);
    } catch (err) {
      setError("Failed to fetch contacts");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (editContact) {
        await API.put(`/contacts/${editContact._id}`, formData);
        setMessage("Contact updated successfully");
      } else {
        await API.post("/contacts", formData);
        setMessage("Contact added successfully");
      }
      setFormData({ name: "", phone: "", relationship: "" });
      setShowForm(false);
      setEditContact(null);
      fetchContacts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save contact");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (contact) => {
    setEditContact(contact);
    setFormData({
      name: contact.name,
      phone: contact.phone,
      relationship: contact.relationship,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this contact?")) return;
    try {
      await API.delete(`/contacts/${id}`);
      setMessage("Contact deleted");
      fetchContacts();
    } catch (err) {
      setError("Failed to delete contact");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditContact(null);
    setFormData({ name: "", phone: "", relationship: "" });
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
          <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
        </div>
      </div>

      {/* Main */}
      <div style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.title}>Emergency Contacts</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            style={styles.addBtn}
          >
            {showForm ? "Cancel" : "+ Add Contact"}
          </button>
        </div>

        {/* Messages */}
        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        {/* Add/Edit Form */}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>
              {editContact ? "Edit Contact" : "Add New Contact"}
            </h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Contact name"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Relationship</label>
                <select
                  name="relationship"
                  value={formData.relationship}
                  onChange={handleChange}
                  required
                  style={styles.input}
                >
                  <option value="">Select relationship</option>
                  <option value="Mother">Mother</option>
                  <option value="Father">Father</option>
                  <option value="Sister">Sister</option>
                  <option value="Brother">Brother</option>
                  <option value="Friend">Friend</option>
                  <option value="Husband">Husband</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={styles.formButtons}>
                <button
                  type="submit"
                  disabled={loading}
                  style={styles.saveBtn}
                >
                  {loading ? "Saving..." : editContact ? "Update" : "Add Contact"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Contacts List */}
        <div style={styles.list}>
          {contacts.length === 0 ? (
            <div style={styles.empty}>
              <p>No emergency contacts added yet</p>
              <p style={styles.emptyHint}>
                Add trusted contacts who will be notified during emergencies
              </p>
            </div>
          ) : (
            contacts.map((contact) => (
              <div key={contact._id} style={styles.contactCard}>
                <div style={styles.contactLeft}>
                  <div style={styles.avatar}>
                    {contact.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p style={styles.contactName}>{contact.name}</p>
                    <p style={styles.contactPhone}>📞 {contact.phone}</p>
                    <p style={styles.contactRel}>
                      👥 {contact.relationship}
                    </p>
                  </div>
                </div>
                <div style={styles.contactActions}>
                  <button
                    onClick={() => handleEdit(contact)}
                    style={styles.editBtn}
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(contact._id)}
                    style={styles.deleteBtn}
                  >
                    🗑️
                  </button>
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
  main: {
    maxWidth: "600px",
    margin: "0 auto",
    padding: "24px 16px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  title: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#333",
    margin: 0,
  },
  addBtn: {
    backgroundColor: "#c0392b",
    color: "#fff",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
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
  formCard: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  formTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#333",
    margin: "0 0 16px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#333",
  },
  input: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    outline: "none",
  },
  formButtons: {
    display: "flex",
    gap: "10px",
  },
  saveBtn: {
    flex: 1,
    padding: "10px",
    backgroundColor: "#c0392b",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
  cancelBtn: {
    flex: 1,
    padding: "10px",
    backgroundColor: "#eee",
    color: "#333",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  empty: {
    textAlign: "center",
    color: "#888",
    padding: "40px 20px",
    backgroundColor: "#fff",
    borderRadius: "12px",
  },
  emptyHint: {
    fontSize: "13px",
    marginTop: "8px",
  },
  contactCard: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  contactLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    backgroundColor: "#c0392b",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "700",
  },
  contactName: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#333",
    margin: "0 0 4px",
  },
  contactPhone: {
    fontSize: "13px",
    color: "#555",
    margin: "0 0 2px",
  },
  contactRel: {
    fontSize: "12px",
    color: "#888",
    margin: 0,
  },
  contactActions: {
    display: "flex",
    gap: "8px",
  },
  editBtn: {
    background: "none",
    border: "1px solid #ddd",
    borderRadius: "6px",
    padding: "6px 10px",
    cursor: "pointer",
    fontSize: "16px",
  },
  deleteBtn: {
    background: "none",
    border: "1px solid #ddd",
    borderRadius: "6px",
    padding: "6px 10px",
    cursor: "pointer",
    fontSize: "16px",
  },
};

export default Contacts;