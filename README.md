# CarePoint — Doctor Appointment Booking System

A responsive academic project built with **HTML, CSS, JavaScript, Node.js and Express**.

## Features
- Browse six sample doctors and their specialties
- Search doctors by name, specialty, experience or consultation fee; filter by specialty and sort by fee or experience
- View date-specific slots that respect each doctor's clinic days, existing bookings and elapsed times
- Book an appointment with patient name, email, phone and optional reason
- Server-side validation and duplicate-slot prevention
- Booking confirmation with a unique appointment ID
- View all appointments and cancel a booking
- Appointments persist in `data/appointments.json`
- Responsive layout for desktop and mobile

## Requirements
- Node.js 18 or later
- npm

## Run locally
1. Extract the ZIP file.
2. Open the project folder in VS Code.
3. Open the terminal in that folder.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Start the server:
   ```bash
   npm start
   ```
6. Open **http://localhost:3000** in your browser.

The `data` folder and `appointments.json` file are created automatically when the first appointment is saved.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/doctors` | List doctors |
| GET | `/api/slots?doctorId=1&date=YYYY-MM-DD` | Available slots |
| GET | `/api/appointments` | List bookings |
| POST | `/api/appointments` | Create booking |
| PATCH | `/api/appointments/:id/cancel` | Cancel booking |

## Suggested division for 7 group members
1. **Member 1 — UI/UX:** page layout, hero section and responsive design
2. **Member 2 — Doctor directory:** doctor cards, search and specialty filters
3. **Member 3 — Booking form:** patient details, date picker and time-slot UI
4. **Member 4 — Backend APIs:** Express server and doctor/slot endpoints
5. **Member 5 — Booking logic:** validation, booking creation and duplicate prevention
6. **Member 6 — Appointment management:** appointment list, confirmation and cancellation
7. **Member 7 — Integration & QA:** connect frontend/backend, test edge cases, README and GitHub submission

All members should review and understand the complete code before presenting.

## GitHub submission
Create a new GitHub repository, then run:
```bash
git init
git add .
git commit -m "Build Doctor Appointment Booking System"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/doctor-appointment-booking.git
git push -u origin main
```
Replace the remote URL with your actual repository URL.

## Important
This is a demonstration project with sample doctors and local JSON-file storage. It is not connected to a real hospital, doctor calendar, payment gateway or medical-record system. Do not enter real sensitive patient information. For production use, add authentication, a database, HTTPS, privacy controls and secure deployment.
