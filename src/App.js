import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Cookies from "js-cookie";

import Navbar from "./components/Navbar";
import RegisterCard from "./pages/Register";
import Login from "./pages/Login";
import UserLogs from "./pages/my-attendance"
import AdminLogs from "./pages/viewadmin";
import AddentanceLogs from "./pages/attendancelogs"
import Home from "./pages/Home"


function App() {
  // Auth state: token and role
  const [auth, setAuth] = useState({
    token: Cookies.get("token") || null,
    role: Cookies.get("role") || null,
  });

  // Optional: keep auth in sync with cookies if user refreshes page
  useEffect(() => {
    setAuth({
      token: Cookies.get("token") || null,
      role: Cookies.get("role") || null,
    });
  }, []);

  return (
    <Router>
      <Navbar auth={auth} setAuth={setAuth} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={<Login setAuth={setAuth} />}
        />
        <Route
          path="/register"
          element={<RegisterCard setAuth={setAuth} />}
        />
        <Route path="/my-attendance" element={<UserLogs />} />
        <Route path="/view-admin-details" element={<AdminLogs />} />
        <Route path="/view-attendance-logs" element={<AddentanceLogs />} />
      </Routes>
    </Router>
  );
}

export default App;
