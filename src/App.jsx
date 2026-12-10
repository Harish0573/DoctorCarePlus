import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./pages/Navbar";
import Footer from "./components/Footer";
import MobileBottomNav from "./components/MobileBottomNav";
import FridayAssistant from "./components/FridayAssistant";
import NotificationCenter from "./components/NotificationCenter";
import ToastBanner from "./components/ToastBanner";
import ScrollManager from "./components/ScrollManager";
import PageTransition from "./components/PageTransition";

import Home from "./pages/home";
import DoctorProfilePage from "./pages/DoctorProfilePage";
import AppointmentBooking from "./AppointmentBooking";
import Confirmation from "./Confirmation";
import Login from "./pages/Login";
import DoctorRegister from "./pages/DoctorRegister";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientDashboard from "./pages/PatientDashboard";
import AddClinic from "./pages/AddClinic";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ScrollManager />
        <div className="min-h-screen flex flex-col bg-[#f9fafb] text-[#1f2937]">
          <Navbar />
          <ToastBanner />

          <PageTransition>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/doctor/:id" element={<DoctorProfilePage />} />
              <Route path="/book" element={<AppointmentBooking />} />
              <Route path="/confirmation" element={<Confirmation />} />

              {/* Auth routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Login />} />
              <Route path="/doctor-login" element={<Login />} />

              {/* Patient routes */}
              <Route path="/patient/dashboard" element={<PatientDashboard />} />
              <Route path="/appointments" element={<PatientDashboard />} />

              {/* Physician, Clinic & Admin routes */}
              <Route path="/register-doctor" element={<DoctorRegister />} />
              <Route path="/add-clinic" element={<AddClinic />} />
              <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </PageTransition>

          <Footer />
          <MobileBottomNav />
          <NotificationCenter />
          <FridayAssistant />
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;