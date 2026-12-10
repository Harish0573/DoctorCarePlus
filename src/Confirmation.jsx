// src/Confirmation.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Css/Confirmation.css';

const Confirmation = () => {
  const appointment = {
    doctor: "Dr. Sarah Johnson",
    specialty: "Cardiology",
    date: "June 15, 2023",
    time: "10:00 AM",
    duration: "30 minutes",
    type: "Video Consultation",
    confirmation: "A9B2C4D7E1"
  };

  return (
    <div className="confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-header">
          <div className="checkmark">
            <i className="fas fa-check-circle"></i>
          </div>
          <h1>Appointment Confirmed!</h1>
          <p>Your appointment with {appointment.doctor} has been scheduled</p>
        </div>

        <div className="confirmation-details">
          <div className="detail">
            <i className="fas fa-user-md"></i>
            <div>
              <p>Doctor</p>
              <h3>{appointment.doctor}</h3>
              <p>{appointment.specialty}</p>
            </div>
          </div>

          <div className="detail">
            <i className="fas fa-calendar-alt"></i>
            <div>
              <p>Date & Time</p>
              <h3>{appointment.date} at {appointment.time}</h3>
              <p>{appointment.duration} • {appointment.type}</p>
            </div>
          </div>

          <div className="detail">
            <i className="fas fa-file-alt"></i>
            <div>
              <p>Confirmation</p>
              <h3>{appointment.confirmation}</h3>
              <p>Keep this for your records</p>
            </div>
          </div>
        </div>

        <div className="confirmation-actions">
          <button className="btn btn-primary">
            <i className="fas fa-calendar-plus"></i> Add to Calendar
          </button>
          <button className="btn btn-outline">
            <i className="fas fa-envelope"></i> Email Details
          </button>
        </div>

        <div className="next-steps">
          <h3>Next Steps</h3>
          <ul>
            <li>
              <i className="fas fa-video"></i>
              <div>
                <strong>Video Consultation</strong>
                <p>A link to join the video call will be sent 30 minutes before your appointment</p>
              </div>
            </li>
            <li>
              <i className="fas fa-file-medical"></i>
              <div>
                <strong>Complete Medical History</strong>
                <p>Fill out your medical history form to help your doctor prepare</p>
              </div>
            </li>
            <li>
              <i className="fas fa-bell"></i>
              <div>
                <strong>Reminders</strong>
                <p>You'll receive SMS and email reminders 24 hours and 1 hour before your appointment</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="confirmation-footer">
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <p>Need to make changes? <Link to="/">Contact Support</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Confirmation; 