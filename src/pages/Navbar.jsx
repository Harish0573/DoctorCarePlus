import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
   <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
  <div className="container-fluid">

    <Link className="navbar-brand" to="/">DoctorApp</Link>

    {/* ❌ REMOVE TOGGLER (optional for now) */}
    {/* <button className="navbar-toggler" ... /> */}

    {/* ✅ FORCE SHOW */}
    <div className="navbar-collapse show">
      <ul className="navbar-nav ms-auto">

        <li className="nav-item">
          <Link className="nav-link" to="/">Home</Link>
        </li>

        <li className="nav-item">
          <Link className="nav-link" to="/book">Book Appointment</Link>
        </li>

        <li className="nav-item">
          <Link className="nav-link" to="/register">Patient Register</Link>
        </li>

        <li className="nav-item">
          <Link className="nav-link" to="/login">Patient Login</Link>
        </li>

        <li className="nav-item">
          <Link className="nav-link" to="/register-doctor">Doctor Register</Link>
        </li>

        <li className="nav-item">
          <Link className="nav-link" to="/doctor-dashboard">Doctor Dashboard</Link>
        </li>

      </ul>
    </div>

  </div>
</nav>
  );
}

export default Navbar;