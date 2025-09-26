import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const MyAttendance = () => {
  const [logs, setLogs] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginTime, setLoginTime] = useState(null);
  const timerRef = useRef(null);
  const [seconds, setSeconds] = useState(0);

  const token = Cookies.get("token");

  // Fetch logs from backend
  const fetchLogs = async () => {
    try {
      const res = await axios.get("http://localhost:8080/logs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLogs(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch logs");
    }
  };

  useEffect(() => {
    fetchLogs();
    return () => clearInterval(timerRef.current);
  }, []);

  // Timer for current session
  useEffect(() => {
    if (isLoggedIn) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
      setSeconds(0);
    }
  }, [isLoggedIn]);

  // Format time for display
  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h.toString().padStart(2, "0")}:${m
      .toString()
      .padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Calculate total hours between login and logout
  const calculateHours = (login, logout) => {
    if (!logout) return "-";
    try {
      const [loginDateStr, loginTimeStr] = login.split(" "); // "25/09/2025", "07:31PM"
      const [logoutDateStr, logoutTimeStr] = logout.split(" ");

      const parseDateTime = (dateStr, timeStr) => {
        const [day, month, year] = dateStr.split("/").map(Number);
        let [hour, minute] = timeStr.match(/\d+/g).map(Number);
        if (timeStr.includes("PM") && hour < 12) hour += 12;
        if (timeStr.includes("AM") && hour === 12) hour = 0;
        return new Date(year, month - 1, day, hour, minute);
      };

      const loginDate = parseDateTime(loginDateStr, loginTimeStr);
      const logoutDate = parseDateTime(logoutDateStr, logoutTimeStr);

      const diffHours = (logoutDate - loginDate) / (1000 * 60 * 60);
      return diffHours.toFixed(2);
    } catch {
      return "-";
    }
  };

  // Handle login
  const handleLogin = async () => {
    try {
      const res = await axios.post(
        "http://localhost:8080/marklogin",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsLoggedIn(true);
      setLoginTime(res.data.loginTime);
      toast.success(res.data.message);
      fetchLogs(); // update logs
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Login failed");
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      const res = await axios.post(
        "http://localhost:8080/marklogout",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsLoggedIn(false);
      toast.success(res.data.message);
      fetchLogs();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Logout failed");
    }
  };

  // Circle progress for timer
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const progress = (seconds % 3600) / 3600; // 1 hour max circle
  const dashoffset = circumference * (1 - progress);

  return (
    <div style={styles.container}>
      <ToastContainer position="top-right" autoClose={3000} />
      <h2 style={{ textAlign: "center", marginBottom: 20 }}>My Attendance</h2>

      {/* Timer Circle */}
      <div style={styles.timerContainer}>
        <svg width={150} height={150}>
          <circle
            cx={75}
            cy={75}
            r={radius}
            stroke="#ccc"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx={75}
            cy={75}
            r={radius}
            stroke="#2c3e50"
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashoffset}
            strokeLinecap="round"
            transform="rotate(-90 75 75)"
          />
          <text
            x="50%"
            y="50%"
            dominantBaseline="middle"
            textAnchor="middle"
            fontSize="16"
          >
            {formatTime(seconds)}
          </text>
        </svg>
      </div>

      {/* Login / Logout Button */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
        {!isLoggedIn ? (
          <button style={styles.button} onClick={handleLogin}>
            Login
          </button>
        ) : (
          <button style={styles.button} onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>

      {/* Logs Table */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Date</th>
            <th style={styles.th}>Login Time</th>
            <th style={styles.th}>Logout Time</th>
            <th style={styles.th}>Total Hours</th>
          </tr>
        </thead>
        <tbody>
          {logs.length === 0 ? (
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>
                No logs found
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log.id}>
                <td style={styles.td}>{log.loginDate}</td>
                <td style={styles.td}>{log.loginTime}</td>
                <td style={styles.td}>{log.logoutTime || "-"}</td>
                <td style={styles.td}>
                  {calculateHours(log.loginTime, log.logoutTime)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const styles = {
  container: {
    padding: 30,
    fontFamily: "Arial, sans-serif",
  },
  timerContainer: {
    display: "flex",
    justifyContent: "center",
    marginBottom: 20,
  },
  button: {
    padding: "10px 20px",
    fontSize: 16,
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    borderRadius: 5,
    cursor: "pointer",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 20,
  },
  th: {
    border: "1px solid #ccc",
    padding: 8,
    textAlign: "center",
    backgroundColor: "#f0f0f0",
  },
  td: {
    border: "1px solid #ccc",
    padding: 8,
    textAlign: "center",
  },
};

export default MyAttendance;
