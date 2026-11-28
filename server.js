const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "appointments.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const doctors = [
  { id: 1, name: "Dr. Ananya Rao", specialty: "Cardiologist", experience: "12 years", fee: 700, initials: "AR", color: "#e8efff", days: [1,2,3,4,5,6] },
  { id: 2, name: "Dr. Rahul Sharma", specialty: "Dermatologist", experience: "9 years", fee: 500, initials: "RS", color: "#e5f7f1", days: [1,2,3,4,5] },
  { id: 3, name: "Dr. Meera Nair", specialty: "Pediatrician", experience: "11 years", fee: 600, initials: "MN", color: "#fff1e6", days: [1,2,3,4,5,6] },
  { id: 4, name: "Dr. Arjun Kumar", specialty: "Orthopedic", experience: "15 years", fee: 800, initials: "AK", color: "#f3eaff", days: [1,2,3,4,5] },
  { id: 5, name: "Dr. Priya Reddy", specialty: "General Physician", experience: "8 years", fee: 400, initials: "PR", color: "#ffeaf0", days: [0,1,2,3,4,5,6] },
  { id: 6, name: "Dr. Karthik Iyer", specialty: "Neurologist", experience: "13 years", fee: 900, initials: "KI", color: "#e6f5fb", days: [1,2,3,4,5] }
];
const slots = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"];

function readAppointments() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return []; }
}
function writeAppointments(items) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}
function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return false;
  const [year, month, day] = date.split("-").map(Number);
  const d = new Date(date + "T00:00:00");
  const today = new Date(); today.setHours(0,0,0,0);
  return !Number.isNaN(d.getTime()) && d.getFullYear() === year &&
    d.getMonth() === month - 1 && d.getDate() === day && d >= today;
}
function doctorWorksOnDate(doctor, date) {
  return doctor.days.includes(new Date(date + "T00:00:00").getDay());
}
function isFutureSlot(date, time) {
  const match = /^(\d{2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!match) return false;
  let hours = Number(match[1]) % 12;
  if (match[3] === "PM") hours += 12;
  const startsAt = new Date(`${date}T${String(hours).padStart(2, "0")}:${match[2]}:00`);
  return startsAt > new Date();
}

app.get("/api/doctors", (_req, res) => res.json(doctors));
app.get("/api/slots", (req, res) => {
  const doctorId = Number(req.query.doctorId);
  const date = req.query.date;
  const doctor = doctors.find(d => d.id === doctorId);
  if (!doctor || !validDate(date)) return res.status(400).json({ error: "Choose a valid doctor and future date." });
  const booked = readAppointments().filter(a => a.doctorId === doctorId && a.date === date && a.status !== "Cancelled").map(a => a.time);
  res.json(slots.filter(s => doctorWorksOnDate(doctor, date) && isFutureSlot(date, s) && !booked.includes(s)));
});
app.get("/api/appointments", (_req, res) => {
  const items = readAppointments().sort((a,b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  res.json(items);
});
app.post("/api/appointments", (req, res) => {
  const { doctorId, patientName, email, phone, date, time, reason } = req.body || {};
  const doctor = doctors.find(d => d.id === Number(doctorId));
  if (!doctor) return res.status(400).json({ error: "Please select a valid doctor." });
  if (typeof patientName !== "string" || patientName.trim().length < 2) return res.status(400).json({ error: "Enter the patient's full name." });
  const cleanEmail = typeof email === "string" ? email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return res.status(400).json({ error: "Enter a valid email address." });
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";
  const phoneDigits = cleanPhone.replace(/\D/g, "");
  if (!/^\+?[0-9][0-9\s-]*$/.test(cleanPhone) || phoneDigits.length < 10 || phoneDigits.length > 15)
    return res.status(400).json({ error: "Enter a valid phone number (10–15 digits)." });
  if (!validDate(date)) return res.status(400).json({ error: "Choose today or a future date." });
  if (!slots.includes(time)) return res.status(400).json({ error: "Choose a valid time slot." });
  if (!doctorWorksOnDate(doctor, date)) return res.status(400).json({ error: "This doctor is not available on the selected day." });
  if (!isFutureSlot(date, time)) return res.status(400).json({ error: "That appointment time has passed. Choose a future time." });
  const items = readAppointments();
  if (items.some(a => a.doctorId === doctor.id && a.date === date && a.time === time && a.status !== "Cancelled"))
    return res.status(409).json({ error: "That slot has just been booked. Please choose another." });
  const appointment = {
    id: "APT-" + Date.now().toString(36).toUpperCase(),
    doctorId: doctor.id, doctorName: doctor.name, specialty: doctor.specialty,
    fee: doctor.fee, patientName: patientName.trim(), email: cleanEmail,
    phone: cleanPhone, date, time, reason: typeof reason === "string" ? reason.trim() : "",
    status: "Confirmed", createdAt: new Date().toISOString()
  };
  items.push(appointment); writeAppointments(items);
  res.status(201).json(appointment);
});
app.patch("/api/appointments/:id/cancel", (req, res) => {
  const items = readAppointments();
  const item = items.find(a => a.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Appointment not found." });
  if (item.status === "Cancelled") return res.status(400).json({ error: "Appointment is already cancelled." });
  item.status = "Cancelled"; item.cancelledAt = new Date().toISOString();
  writeAppointments(items); res.json(item);
});

app.listen(PORT, () => console.log(`Doctor Appointment Booking System running at http://localhost:${PORT}`));