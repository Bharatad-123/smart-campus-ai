import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NoticeBoard from "./NoticeBoard";
import Analytics from "./Analytics";
import AdminStudents from "./AdminStudents";
import FacultyManage from "./FacultyManage";
import FacultyPanel from "./FacultyPanel";
import StudentPanel from "./StudentPanel";
import RiskCard from "./RiskCard";
import Timetable from "./Timetable";
import Fees from "./Fees";
import ChatBox from "./ChatBox";
import DashScene from "./DashScene";

const TABS = {
  admin: [
    ["home", "Overview"],
    ["students", "Students"],
    ["faculty", "Faculty"],
    ["timetable", "Timetable"],
    ["fees", "Fees"],
    ["assistant", "Assistant"],
  ],
  faculty: [
    ["home", "Overview"],
    ["classroom", "Attendance and marks"],
    ["timetable", "Timetable"],
    ["assistant", "Assistant"],
  ],
  student: [
    ["home", "Overview"],
    ["records", "My records"],
    ["timetable", "Timetable"],
    ["fees", "My fees"],
    ["assistant", "Assistant"],
  ],
};

const ABOUT = {
  students: "Add students and see the full list.",
  faculty: "Add faculty accounts and see who teaches.",
  classroom: "Save attendance and enter marks.",
  records: "Your attendance, marks and risk level.",
  timetable: "The weekly class schedule.",
  fees: "Fee records and payment status.",
  assistant: "Ask a question about your data.",
};

const tilt = (e) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform =
    "perspective(600px) rotateX(" + -y * 18 + "deg) rotateY(" + x * 18 + "deg) translateY(-4px)";
};
const flat = (e) => {
  e.currentTarget.style.transform = "";
};

export default function RoleDashboard({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("home");
  const tabs = TABS[role] || TABS.student;

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="v2-shell">
      <header className="v2-hero">
        <DashScene />
        <div className="v2-wrap v2-layer">
          <div className="v2-bar">
            <span className="v2-brand">SmartCampus AI</span>
            <button
              className="v2-logout"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Log out
            </button>
          </div>
          <div className="v2-intro">
            <p>{today}</p>
            <h1 className="v2-title">Welcome, {user?.name}</h1>
            <span className="v2-role">{user?.role}</span>
          </div>
        </div>
      </header>

      <nav className="v2-nav">
        <div className="v2-wrap v2-pills">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={"v2-pill " + (tab === id ? "v2-pill-on" : "")}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      <main className="v2-wrap v2-main">
        {tab === "home" && (
          <>
            <div className="v2-cards">
              {tabs.slice(1).map(([id, label]) => (
                <button
                  key={id}
                  className="v2-card"
                  onClick={() => setTab(id)}
                  onMouseMove={tilt}
                  onMouseLeave={flat}
                >
                  <span className="v2-badge">{label.charAt(0)}</span>
                  <strong>{label}</strong>
                  <small>{ABOUT[id]}</small>
                </button>
              ))}
            </div>
            <NoticeBoard role={role} />
            <Analytics role={role} />
          </>
        )}
        {tab === "students" && role === "admin" && <AdminStudents />}
        {tab === "faculty" && role === "admin" && <FacultyManage />}
        {tab === "classroom" && role === "faculty" && <FacultyPanel />}
        {tab === "records" && role === "student" && (
          <>
            <RiskCard />
            <StudentPanel />
          </>
        )}
        {tab === "timetable" && <Timetable role={role} />}
        {tab === "fees" && <Fees role={role} />}
        {tab === "assistant" && <ChatBox />}
      </main>
    </div>
  );
}