import { useEffect, useState } from "react";
import axios from "axios";

export default function DoctorDashboard() {

  const [appointments, setAppointments] = useState([]);

  // 🔥 Logged in doctor id
  const doctorId = localStorage.getItem("userId");

  // ✅ Fetch appointments
  const fetchAppointments = () => {
    if (doctorId) {
      axios
        .get(`http://localhost:8080/api/appointment/doctor/${doctorId}`)
        .then(res => {
          console.log(res.data);
          setAppointments(res.data);
        })
        .catch(err => console.error(err));
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [doctorId]);

  // ✅ Approve function
  const approve = async (id) => {
    try {
      await axios.put(`http://localhost:8080/api/appointment/approve/${id}`);

      // 🔄 refresh list
      fetchAppointments();

    } catch (error) {
      console.error(error);
      alert("Approve failed");
    }
  };

  return (
    <div className="container mt-5">

      <h2 className="text-center mb-4 text-primary">
        Doctor Dashboard
      </h2>

      {appointments.length === 0 ? (
        <p className="text-center">No appointments yet</p>
      ) : (
        <table className="table table-bordered text-center">

          <thead className="table-dark">
            <tr>
              <th>Patient</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {appointments.map((a) => (
              <tr key={a.id}>
                <td>{a.patientName}</td>
                <td>{a.date}</td>
                <td>{a.time}</td>

                <td>
                  {a.status === "PENDING" ? (
                    <span className="badge bg-warning text-dark">
                      PENDING
                    </span>
                  ) : (
                    <span className="badge bg-success">
                      APPROVED
                    </span>
                  )}
                </td>

                <td>
                  {a.status === "PENDING" && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => approve(a.id)}
                    >
                      Approve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      )}

    </div>
  );
}