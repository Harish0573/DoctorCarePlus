import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useUser } from "./context/UserContext";

import DoctorProfile from "./doctorDashboard";
import AppointmentBooking from "./AppointmentBooking";
import Confirmation from "./Confirmation";
import Navbar from "./pages/Navbar";
import DoctorRegister from "./pages/DoctorRegister";
import Home from "./pages/home";

// 👉 NEW PAGES (create these if not exist)
import Login from "./pages/Login";
import Register from "./pages/Register";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientAppointments from "./pages/PatientAppointments";
import PatientDashboard from "./pages/PatientDashboard";



function App() {
  const { user } = useUser();

  return (
    <Router>
      <div className="app">

        {/* ✅ Navbar always visible */}
        <Navbar />

        <Routes>

          {/* PUBLIC */}
          <Route path="/" element={<Home />} />

          {/* PATIENT */}
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/appointments" element={<PatientAppointments />} />

          {/* BOOKING */}
          <Route path="/book" element={<AppointmentBooking />} />
          <Route path="/confirmation" element={<Confirmation />} />

          {/* DOCTOR */}
          <Route path="/register-doctor" element={<DoctorRegister />} />
          <Route path="/doctor-login" element={<DoctorLogin />} />
          <Route path="/doctor-dashboard" element={<DoctorDashboard />} />

          {/* DOCTOR PROFILE */}
          <Route path="/doctor/:id" element={<DoctorProfile />} />
<Route path="/patient/dashboard" element={<PatientDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;