import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import registerImage from "../images/register.png";

const RegisterCard = ({ setAuth }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    employeeId: "",
    name: "",
    email: "",
    password: "",
    role: "",
    otp: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [errors, setErrors] = useState({});

  const validateField = (name, value) => {
    let error = "";
    if (name === "employeeId") {
      if (!value) error = "Employee ID is required";
      else if (!/^\d{7}$/.test(value)) error = "Employee ID must be 7 digits";
    } else if (name === "name") {
      if (!value) error = "Name is required";
      else if (!/^[A-Za-z\s]+$/.test(value))
        error = "Name can only contain letters and spaces";
    } else if (name === "email") {
      if (!value) error = "Email is required";
      else if (!/^[\w.-]+@([\w-]+\.)+[\w-]{2,4}$/.test(value))
        error = "Invalid email format";
    } else if (name === "password") {
      if (!value) error = "Password is required";
      else if (value.length < 8) error = "Password must be at least 8 chars";
    } else if (name === "role") {
      if (!value) error = "Role is required";
    } else if (name === "otp") {
      if (!value) error = "OTP is required";
      else if (!/^\d{6}$/.test(value)) error = "OTP must be 6 digits";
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

  // Send OTP
  const handleSendOtp = async () => {
    if (!formData.email) {
      toast.error("Enter email first");
      return;
    }
    try {
      await axios.post("http://localhost:8080/api/otp/send", {
        email: formData.email,
      });
      toast.success("OTP sent to your email");
      setOtpSent(true);
      setOtpVerified(false);
    } catch (err) {
      const errMsg = err.response?.data?.error || "Failed to send OTP";
      toast.error(errMsg);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async () => {
    if (!formData.otp) {
      toast.error("Enter OTP first");
      return;
    }
    try {
      await axios.post("http://localhost:8080/verify", {
        email: formData.email,
        otp: formData.otp,
      });
      toast.success("OTP verified successfully");
      setOtpVerified(true);
    } catch (err) {
      const errMsg = err.response?.data?.error || "OTP verification failed";
      toast.error(errMsg);
      setOtpVerified(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });
    setErrors(newErrors);


    if (!otpVerified) {
      toast.error("Please verify OTP before registering");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:8080/api/adminpost",
        formData
      );

      const { token, role, message } = res.data;

      if (token && role) {
        Cookies.set("token", token, { expires: 1 });
        Cookies.set("role", role, { expires: 1 });
        setAuth({ token, role });
      }

      toast.success(message || "User registered successfully");

      setTimeout(() => {
        if (role === "admin") navigate("/view-admin-details");
        else if (role === "user") navigate("/my-attendance");
      }, 1000);

      setFormData({
        employeeId: "",
        name: "",
        email: "",
        password: "",
        role: "",
        otp: "",
      });
      setErrors({});
      setOtpSent(false);
      setOtpVerified(false);
    } catch (err) {
      const errMsg = err.response?.data?.error || "Something went wrong";
      toast.error(errMsg);
    }
  };

  return (
    <div style={styles.container}>
      <ToastContainer position="top-right" autoClose={3000} />
      <div style={styles.card}>
        <div style={styles.left}>
          <img
            src={registerImage}
            alt="Register"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div style={styles.right}>
          <h2>Register Employee</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              type="number"
              name="employeeId"
              placeholder="Employee ID"
              value={formData.employeeId}
              onChange={handleChange}
              onBlur={handleBlur}
              style={inputStyle(errors.employeeId)}
            />
            {errors.employeeId && <small style={styles.error}>{errors.employeeId}</small>}

            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              style={inputStyle(errors.name)}
            />
            {errors.name && <small style={styles.error}>{errors.name}</small>}

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              style={inputStyle(errors.email)}
            />
            {errors.email && <small style={styles.error}>{errors.email}</small>}

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              style={inputStyle(errors.password)}
            />
            {errors.password && <small style={styles.error}>{errors.password}</small>}

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              onBlur={handleBlur}
              style={inputStyle(errors.role)}
            >
              <option value="">Select Role</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            {errors.role && <small style={styles.error}>{errors.role}</small>}

            {otpSent && (
              <>
                <input
                  type="number"
                  name="otp"
                  placeholder="Enter OTP"
                  value={formData.otp}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  style={inputStyle(errors.otp)}
                />
                {errors.otp && <small style={styles.error}>{errors.otp}</small>}
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  style={styles.button}
                >
                  Verify OTP
                </button>
              </>
            )}

            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <button type="button" onClick={handleSendOtp} style={styles.button}>
                Send OTP
              </button>
              <button type="submit" style={styles.button}>
                Register
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const inputStyle = (error) => ({
  width: "100%",
  padding: "8px",
  border: error ? "1px solid red" : "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box",
  marginBottom: "10px",
});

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
    height: "500px",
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
    padding: "10px",
    backgroundColor: "#2c3e50",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  error: { color: "red" },
};

export default RegisterCard;
