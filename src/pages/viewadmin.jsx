import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const ViewAdminDetails = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editAdmin, setEditAdmin] = useState(null);
  const [deleteAdmin, setDeleteAdmin] = useState(null); // for delete modal
  const [formData, setFormData] = useState({
    employeeId: "",
    name: "",
    email: "",
    password: "",
    role: "",
  });

  const token = Cookies.get("token");
  const role = Cookies.get("role");
  const navigate = useNavigate();

  // Fetch all admins
  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8080/api/getadmin", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdmins(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || role !== "admin") {
      toast.error("Unauthorized access");
      navigate("/login");
      return;
    }
    fetchAdmins();
  }, [token, role, navigate]);

  // Handle delete
  const handleDelete = async () => {
    if (!deleteAdmin) return;
    try {
      await axios.delete(
        `http://localhost:8080/api/deleteadmin/${deleteAdmin.employeeId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Admin deleted successfully");
      setDeleteAdmin(null);
      fetchAdmins();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Delete failed");
    }
  };

  // Open edit popup
  const handleEdit = (admin) => {
    setEditAdmin(admin);
    setFormData({
      employeeId: admin.employeeId,
      name: admin.name,
      email: admin.email,
      password: "",
      role: admin.role,
    });
  };

  // Close edit popup
  const closeEdit = () => {
    setEditAdmin(null);
    setFormData({
      employeeId: "",
      name: "",
      email: "",
      password: "",
      role: "",
    });
  };

  // Open delete modal
  const openDeleteModal = (admin) => setDeleteAdmin(admin);
  const closeDeleteModal = () => setDeleteAdmin(null);

  // Handle edit form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit edit
  const handleUpdate = async () => {
    try {
      const { employeeId, name, email, password, role } = formData;
      const body = { name, email };
      if (password) body.password = password; // update only if typed
      if (role) body.role = role;

      await axios.put(
        `http://localhost:8080/api/updateadmin/${employeeId}`,
        body,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Admin updated successfully");
      closeEdit();
      fetchAdmins();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Update failed");
    }
  };

  return (
    <div style={styles.container}>
      <ToastContainer position="top-right" autoClose={3000} />
      <h2>View Employee Details</h2>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Employee ID</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    No admins found
                  </td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={admin.employeeId}>
                    <td style={styles.td}>{admin.employeeId}</td>
                    <td style={styles.td}>{admin.name}</td>
                    <td style={styles.td}>{admin.email}</td>
                    <td style={styles.td}>{admin.role}</td>
                    <td style={styles.td}>
                      <button
                        style={styles.editButton}
                        onClick={() => handleEdit(admin)}
                      >
                        Edit
                      </button>
                      <button
                        style={styles.deleteButton}
                        onClick={() => openDeleteModal(admin)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Popup */}
      {editAdmin && (
        <div style={styles.popupOverlay}>
          <div style={styles.popup}>
            <h3>Edit Admin</h3>
            <input
              type="text"
              name="name"
              value={formData.name}
              placeholder="Name"
              onChange={handleChange}
              style={styles.input}
            />
            <input
              type="email"
              name="email"
              value={formData.email}
              placeholder="Email"
              onChange={handleChange}
              style={styles.input}
            />
            <input
              type="password"
              name="password"
              value={formData.password}
              placeholder="Password (leave blank to keep)"
              onChange={handleChange}
              style={styles.input}
            />
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              style={styles.input}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <div style={{ marginTop: 10 }}>
              <button style={styles.saveButton} onClick={handleUpdate}>
                Save
              </button>
              <button style={styles.cancelButton} onClick={closeEdit}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteAdmin && (
        <div style={styles.popupOverlay}>
          <div style={styles.popup}>
            <h3>Confirm Delete</h3>
            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteAdmin.name}</strong>?
            </p>
            <div style={{ marginTop: 10 }}>
              <button style={styles.deleteButton} onClick={handleDelete}>
                Delete
              </button>
              <button style={styles.cancelButton} onClick={closeDeleteModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { padding: 30, fontFamily: "Arial, sans-serif" },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 20,
    minWidth: 700,
  },
  th: {
    border: "1px solid #ccc",
    padding: 10,
    textAlign: "center",
    backgroundColor: "#f0f0f0",
  },
  td: {
    border: "1px solid #ccc",
    padding: 10,
    textAlign: "center",
  },
  editButton: {
    marginRight: 5,
    padding: "5px 10px",
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    borderRadius: 4,
  },
  deleteButton: {
    padding: "5px 10px",
    backgroundColor: "red",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    borderRadius: 4,
    marginRight: 5,
  },
  popupOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  popup: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 8,
    width: 400,
    display: "flex",
    flexDirection: "column",
  },
  input: {
    marginBottom: 10,
    padding: 8,
    borderRadius: 4,
    border: "1px solid #ccc",
    width: "100%",
    boxSizing: "border-box",
  },
  saveButton: {
    padding: "8px 15px",
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    marginRight: 10,
    borderRadius: 4,
  },
  cancelButton: {
    padding: "8px 15px",
    backgroundColor: "gray",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    borderRadius: 4,
  },
};

export default ViewAdminDetails;
