import { useEffect, useState } from "react";
import api from "../services/api";

export default function FacultyPanel() {
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState({});
  const [msg, setMsg] = useState("");
  const [mark, setMark] = useState({ student: "", subject: "", exam: "Internal 1", obtained: "", max: 50 });
  const [markMsg, setMarkMsg] = useState("");

  useEffect(() => {
    api.get("/students").then(({ data }) => {
      setStudents(data.students);
      const init = {};
      data.students.forEach((s) => (init[s._id] = "present"));
      setStatus(init);
      if (data.students.length) setMark((m) => ({ ...m, student: data.students[0]._id }));
    });
  }, []);

  const saveAttendance = async () => {
    setMsg("");
    try {
      const records = students.map((s) => ({ student: s._id, status: status[s._id] }));
      await api.post("/attendance", { date, records });
      setMsg("Attendance saved for " + date);
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  };

  const saveMark = async (e) => {
    e.preventDefault();
    setMarkMsg("");
    try {
      await api.post("/marks", { ...mark, obtained: Number(mark.obtained), max: Number(mark.max) });
      setMarkMsg("Marks saved");
      setMark({ ...mark, subject: "", obtained: "" });
    } catch (err) {
      setMarkMsg(err.response?.data?.message || "Error");
    }
  };

  const changeMark = (e) => setMark({ ...mark, [e.target.name]: e.target.value });

  return (
    <div className="mt-10 space-y-10">
      <div>
        <h3 className="mb-4 text-xl font-bold text-slate-800">Mark Attendance</h3>
        <div className="rounded-xl bg-white p-6 shadow">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mb-4 rounded-lg border p-2" />
          {students.length === 0 && <p className="text-slate-400">No students yet. Ask admin to add some.</p>}
          {students.map((s) => (
            <div key={s._id} className="flex items-center justify-between border-t py-2">
              <span>{s.rollNo} - {s.user?.name}</span>
              <select value={status[s._id] || "present"} onChange={(e) => setStatus({ ...status, [s._id]: e.target.value })} className="rounded-lg border p-1">
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>
            </div>
          ))}
          <button onClick={saveAttendance} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">Save Attendance</button>
          {msg && <p className="mt-2 text-sm text-indigo-700">{msg}</p>}
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-xl font-bold text-slate-800">Enter Marks</h3>
        <form onSubmit={saveMark} className="grid gap-3 rounded-xl bg-white p-6 shadow sm:grid-cols-2">
          <select name="student" value={mark.student} onChange={changeMark} className="rounded-lg border p-2" required>
            {students.map((s) => <option key={s._id} value={s._id}>{s.rollNo} - {s.user?.name}</option>)}
          </select>
          <input name="subject" value={mark.subject} onChange={changeMark} placeholder="Subject" className="rounded-lg border p-2" required />
          <input name="exam" value={mark.exam} onChange={changeMark} placeholder="Exam" className="rounded-lg border p-2" required />
          <input name="obtained" type="number" value={mark.obtained} onChange={changeMark} placeholder="Marks obtained" className="rounded-lg border p-2" required />
          <input name="max" type="number" value={mark.max} onChange={changeMark} placeholder="Max marks" className="rounded-lg border p-2" required />
          <button className="rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700">Save Marks</button>
          {markMsg && <p className="text-sm text-indigo-700 sm:col-span-2">{markMsg}</p>}
        </form>
      </div>
    </div>
  );
}
