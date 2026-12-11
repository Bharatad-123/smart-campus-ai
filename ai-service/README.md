# SmartCampus AI

A role-based campus management web application for admin, faculty and students, with academic risk prediction and an assistant chatbot.

## Technologies
- Frontend: React, Vite, Tailwind CSS, Recharts, Axios
- Backend: Node.js, Express
- Database: MongoDB Atlas
- Security: JWT authentication, bcrypt password hashing
- Language: JavaScript only

## Modules
- Login with three roles: admin, faculty, student
- Admin: add students and faculty, post notices, manage fees, manage timetable, view analytics
- Faculty: mark attendance, enter marks, view analytics
- Student: view attendance, marks, risk level, fees, timetable and notices
- Academic risk scoring: weighted score of attendance and marks gives High, Medium or Low risk
- Chat assistant: answers questions about attendance, marks, risk and notices
- Charts: bar and pie charts with Recharts

## How to run
1. Backend: open a terminal in the `backend` folder and run `node server.js` (needs a `.env` file with MONGO_URI, JWT_SECRET, PORT)
2. Frontend: open a terminal in the `Frontend` folder and run `npm run dev`
3. Open http://localhost:5173

## Demo accounts (password 123456)
- Admin: admin@test.com
- Faculty: faculty@test.com
- Student: ravi@test.com