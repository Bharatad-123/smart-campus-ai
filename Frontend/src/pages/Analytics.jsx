import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import api from "../services/api";

function Stat({ label, value, color }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={"mt-1 text-3xl font-bold " + color}>{value}</p>
    </div>
  );
}

function StaffCharts() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/analytics/overview").then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return null;

  const rows = data.students.map((s) => ({
    name: s.name,
    Attendance: s.attendance ?? 0,
    "Average Marks": s.avgMarks ?? 0,
  }));
  const pie = [
    { name: "At risk", value: data.atRisk },
    { name: "Safe", value: data.totalStudents - data.atRisk },
  ];

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">Analytics</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total students" value={data.totalStudents} color="text-indigo-700" />
        <Stat label="At risk" value={data.atRisk} color="text-red-600" />
        <Stat label="Safe" value={data.totalStudents - data.atRisk} color="text-green-600" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-4 shadow lg:col-span-2">
          <p className="mb-2 font-semibold text-slate-700">Attendance and marks per student (%)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Attendance" fill="#12263f" />
                <Bar dataKey="Average Marks" fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="mb-2 font-semibold text-slate-700">Risk split</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" outerRadius={80} label>
                  <Cell fill="#ef4444" />
                  <Cell fill="#22c55e" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentCharts() {
  const [att, setAtt] = useState(null);
  const [marks, setMarks] = useState([]);

  useEffect(() => {
    api.get("/my/attendance").then((r) => setAtt(r.data)).catch(() => {});
    api.get("/my/marks").then((r) => setMarks(r.data.marks)).catch(() => {});
  }, []);

  const pie = att && att.total > 0
    ? [
        { name: "Present", value: att.present },
        { name: "Absent", value: att.total - att.present },
      ]
    : [];
  const bars = marks.map((m) => ({
    name: m.subject + " (" + m.exam + ")",
    Percentage: Math.round((m.obtained / m.max) * 100),
  }));

  if (pie.length === 0 && bars.length === 0) return null;

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">My Charts</h3>
      <div className="grid gap-4 lg:grid-cols-2">
        {pie.length > 0 && (
          <div className="rounded-xl bg-white p-4 shadow">
            <p className="mb-2 font-semibold text-slate-700">Attendance</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} dataKey="value" nameKey="name" outerRadius={80} label>
                    <Cell fill="#22c55e" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
        {bars.length > 0 && (
          <div className="rounded-xl bg-white p-4 shadow">
            <p className="mb-2 font-semibold text-slate-700">Marks by subject (%)</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bars}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="Percentage" fill="#12263f" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Analytics({ role }) {
  return role === "student" ? <StudentCharts /> : <StaffCharts />;
}
