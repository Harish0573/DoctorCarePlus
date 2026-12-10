import { useEffect, useState } from "react";

export default function DoctorDashboard() {

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const doctorId = localStorage.getItem("userId");

  // 🔥 Fetch Appointments
  useEffect(() => {
    if (!doctorId) {
      console.error("Doctor ID not found");
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(
          `http://localhost:8080/api/appointment/doctor/${doctorId}`
        );

        if (!res.ok) throw new Error("Failed to fetch");

        const data = await res.json();

        setAppointments(data);

      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [doctorId]);

  return (
    <div className="container mt-5">

      <h2 className="text-center text-primary mb-4">
        Doctor Dashboard
      </h2>

      {/* 🔄 Loading */}
      {loading && (
        <p className="text-center">Loading appointments...</p>
      )}

      {/* ❌ No Data */}
      {!loading && appointments.length === 0 && (
        <p className="text-center text-muted">
          No appointments yet
        </p>
      )}

      {/* ✅ Appointment List */}
      <div className="row">
        {appointments.map((a) => (
          <div key={a.id} className="col-md-4 mb-3">

            <div className="card shadow-sm p-3">

              <h5 className="mb-2">{a.patientName}</h5>

              <p className="mb-1">
                <b>Date:</b> {a.date}
              </p>

              <p className="mb-1">
                <b>Time:</b> {a.time}
              </p>

              <p className="mt-2 text-success fw-bold">
                ✅ Confirmed
              </p>

            </div>

          </div>
        ))}
      </div>

    </div>
  );
}