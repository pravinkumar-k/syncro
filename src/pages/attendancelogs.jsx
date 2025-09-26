import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const ViewAllLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = Cookies.get("token");
        const response = await axios.get("http://localhost:8080/api/view-all-logs", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Response is a flat array → group by employeeId
        const grouped = response.data.reduce((acc, log) => {
          const { employeeId, name, loginDate, loginTime, logoutTime } = log;

          if (!acc[employeeId]) {
            acc[employeeId] = {
              employeeId,
              name,
              logs: [],
            };
          }

          acc[employeeId].logs.push({ loginDate, loginTime, logoutTime });
          return acc;
        }, {});

        setLogs(Object.values(grouped));
      } catch (error) {
        console.error("Error fetching logs", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  if (loading) {
    return <p>Loading logs...</p>;
  }

  return (
    <div style={styles.container}>
      <h2>All Attendance Logs</h2>
      {logs.length === 0 ? (
        <p>No logs found</p>
      ) : (
        logs.map((emp) => (
          <div key={emp.employeeId} style={styles.card}>
            <h3>Employee ID: {emp.employeeId}</h3>
            <p><strong>Name:</strong> {emp.name}</p>
            <div style={styles.logsContainer}>
              {emp.logs.map((log, index) => (
                <p key={index} style={styles.logItem}>
                  • {log.loginDate} → Login: {log.loginTime} | Logout:{" "}
                  {log.logoutTime || "-"}
                </p>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: 20,
    fontFamily: "Arial, sans-serif",
  },
  card: {
    border: "1px solid #ccc",
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    backgroundColor: "#f9f9f9",
  },
  logsContainer: {
    marginTop: 10,
    paddingLeft: 15,
  },
  logItem: {
    margin: "5px 0",
  },
};

export default ViewAllLogs;
