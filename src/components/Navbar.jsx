import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const Navbar = ({ auth, setAuth }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    Cookies.remove("token");
    Cookies.remove("role");
    setAuth({ token: null, role: null }); // update state
    navigate("/"); // redirect to home
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <span style={styles.brand}>Syncro</span>
      </div>

      <div style={styles.right}>
        {!auth.token && (
          <>
            <Link to="/login" style={styles.link}>
              Login
            </Link>
            <Link to="/register" style={styles.link}>
              Signup
            </Link>
          </>
        )}

        {auth.token && auth.role === "admin" && (
          <>
            <Link to="/view-admin-details" style={styles.link}>
              View Admin Details
            </Link>
            <Link to="/view-attendance-logs" style={styles.link}>
              View All Attendance Logs
            </Link>
            <button onClick={handleLogout} style={styles.logout}>
              Logout
            </button>
          </>
        )}

        {auth.token && auth.role === "user" && (
          <>
            <Link to="/my-attendance" style={styles.link}>
              My Attendance
            </Link>
            <button onClick={handleLogout} style={styles.logout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 20px",
    backgroundColor: "#2c3e50",
    color: "#fff",
  },
  left: { fontSize: "20px", fontWeight: "bold" },
  brand: { color: "#fff", textDecoration: "none" },
  right: { display: "flex", alignItems: "center", gap: "15px" },
  link: { color: "#fff", textDecoration: "none" },
  logout: {
    padding: "5px 10px",
    cursor: "pointer",
    backgroundColor: "#e74c3c",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
  },
};

export default Navbar;
