import { useEffect, useState } from "react";
import api from "../services/api";

export default function StudentPanel() {
  const [att, setAtt] = useState(null);
  const [marks, setMarks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/my/attendance").then(({ data }) => setAtt(data)).catch((e) => setError(e.response?.data?.message || "Error"));
    api.get("/my/marks").then(({ data }) => setMarks(data.marks)).catch(() => {});
  }, []);

  return (
    <div className="mt-10 space-y-10">
      {error && <p className="rounded bg-yellow-50 p-3 text-yellow-800">{error}. Ask admin to add you from the Admin page.</p>}
      {att && (
        <div>
          <h3 className="mb-4 text-xl font-bold text-slate-800">My Attendance</h3>
          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-3xl font-bold text-indigo-700">{att.percentage}%</p>
            <p className="text-slate-500">{att.present} present out of {att.total} days</p>
          </div>
        </div>
      )}
      <div>
        <h3 className="mb-4 text-xl font-bold text-slate-800">My Marks</h3>
        <table className="w-full overflow-hidden rounded-xl bg-white text-left shadow">
          <thead className="bg-slate-100 text-sm text-slate-600">
            <tr><th className="p-3">Subject</th><th className="p-3">Exam</th><th className="p-3">Marks</th></tr>
          </thead>
          <tbody>
            {marks.map((m) => (
              <tr key={m._id} className="border-t">
                <td className="p-3">{m.subject}</td><td className="p-3">{m.exam}</td><td className="p-3">{m.obtained} / {m.max}</td>
              </tr>
            ))}
            {marks.length === 0 && <tr><td className="p-3 text-slate-400" colSpan="3">No marks yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
