import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",              // ✅ NEW FIELD
    role: "PATIENT"       // ✅ FIXED (no dropdown now)
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:8080/api/auth/register", form); // ✅ updated API

      alert("Patient Registered Successfully!");
      navigate("/login");

    } catch (error) {
      console.error("Registration failed:", error);
      alert("Registration failed. Please try again.");
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "400px" }}>
      <h2 className="text-center mb-4">Patient Register</h2>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          name="name"
          placeholder="Name"
          onChange={handleChange}
          className="form-control mb-2"
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          className="form-control mb-2"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          className="form-control mb-2"
          required
        />

        {/* ✅ AGE FIELD */}
        <input
          type="number"
          name="age"
          placeholder="Age"
          onChange={handleChange}
          className="form-control mb-3"
          required
        />

        {/* ❌ ROLE REMOVED */}

        <button type="submit" className="btn btn-primary w-100 mb-2">
          Register
        </button>

        <button
          type="button"
          onClick={() => navigate("/login")}
          className="btn btn-outline-secondary w-100"
        >
          Already have an account? Login
        </button>

      </form>
    </div>
  );
}

export default Register;
