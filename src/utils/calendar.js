export function downloadAppointmentIcs(appointment) {
  const safeDate = (appointment.date || new Date().toISOString().split("T")[0]).replace(/-/g, "");
  const startHour = parseTimeTo24h(appointment.time || "10:00 AM");
  const endHour = String((parseInt(startHour.slice(0, 2), 10) + 1) % 24).padStart(2, "0") + startHour.slice(2);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DoctorCare+//Appointment//EN",
    "BEGIN:VEVENT",
    `UID:${appointment.confirmationCode || Date.now()}@doctorcareplus.app`,
    `DTSTART:${safeDate}T${startHour}00`,
    `DTEND:${safeDate}T${endHour}00`,
    `SUMMARY:Consultation with ${appointment.doctorName || "Doctor"} (${appointment.doctorSpecialty || "Specialist"})`,
    `DESCRIPTION:Confirmation Code: ${appointment.confirmationCode || "N/A"}\\nMode: ${appointment.visitType === "video" ? "HD Video Consultation" : "In-Person Visit"}\\nPatient: ${appointment.patientName || ""}`,
    `LOCATION:${appointment.visitType === "video" ? "DoctorCare+ Telehealth Room" : appointment.clinicName || "DoctorCare+ Clinic"}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `DoctorCare-${appointment.confirmationCode || "appointment"}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseTimeTo24h(timeStr) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr.trim());
  if (!match) return "1000";
  let hour = parseInt(match[1], 10);
  const min = match[2];
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hour !== 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  return `${String(hour).padStart(2, "0")}${min}`;
}

export function generateConfirmationCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "DC-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function getNextSevenDays() {
  const days = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const iso = d.toISOString().split("T")[0];
    days.push({
      iso,
      weekday: i === 0 ? "Today" : i === 1 ? "Tmrw" : d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: d.getDate(),
      month: d.toLocaleDateString("en-US", { month: "short" }),
    });
  }
  return days;
}
