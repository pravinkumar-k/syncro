import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import loginImage from "../images/login.png";

const Login = ({ setAuth }) => { // ✅ Accept setAuth from App.js
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validateField = (name, value) => {
    let error = "";
    if (name === "email") {
      if (!value) error = "Email is required";
      else if (!/^[\w.-]+@([\w-]+\.)+[\w-]{2,4}$/.test(value))
        error = "Invalid email format";
    } else if (name === "password") {
      if (!value) error = "Password is required";
      else if (value.length < 8)
        error = "Password must be at least 8 characters";
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fix errors before submitting");
      return;
    }

    try {
      const res = await axios.post("http://localhost:8080/login", formData);

      const { token, role, message } = res.data;

      if (token && role) {
        Cookies.set("token", token, { expires: 1 });
        Cookies.set("role", role, { expires: 1 });
        setAuth({ token, role }); // ✅ Update navbar immediately
      }

      toast.success(message || "Login successful");

      // Navigate after short delay
      setTimeout(() => {
        // Redirect based on role
        if (role === "admin") navigate("/view-admin-details");
        else if (role === "user") navigate("/my-attendance");
        else navigate("/");
      },1000);

      // Reset form
      setFormData({ email: "", password: "" });
      setErrors({});
    } catch (err) {
      const errMsg = err.response?.data?.error || "Something went wrong";
      toast.error(errMsg);
    }
  };

  return (
    <div style={styles.container}>
      <ToastContainer position="top-right" />
      <div style={styles.card}>
        {/* Left Image */}
        <div style={styles.left}>
          <img
            src={loginImage}
            alt="Login"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        {/* Right Form */}
        <div style={styles.right}>
          <h2 style={{ marginBottom: "20px" }}>Login</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Email */}
            <div style={{ marginBottom: "15px" }}>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                style={{
                  width: "100%",
                  padding: "10px",
                  border: errors.email ? "1px solid red" : "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
              {errors.email && (
                <small style={{ color: "red" }}>{errors.email}</small>
              )}
            </div>

            {/* Password */}
            <div style={{ position: "relative", marginBottom: "15px" }}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                style={{
                  width: "100%",
                  padding: "10px 40px 10px 10px",
                  border: errors.password ? "1px solid red" : "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  cursor: "pointer",
                  color: "#555",
                }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
              {errors.password && (
                <small style={{ color: "red" }}>{errors.password}</small>
              )}
            </div>

            {/* Submit Button */}
            <button type="submit" style={styles.button}>
              Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#f0f2f5",
  },
  card: {
    display: "flex",
    width: "800px",
    height: "450px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
    borderRadius: "10px",
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  left: { flex: 1 },
  right: {
    flex: 1,
    padding: "40px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  form: { display: "flex", flexDirection: "column" },
  button: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    marginTop: "10px",
    fontWeight: "bold",
  },
};

export default Login;
