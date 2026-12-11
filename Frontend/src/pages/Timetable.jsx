import { useEffect, useState } from "react";
import api from "../services/api";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function Timetable({ role }) {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({ day: "Monday", startTime: "09:00", endTime: "10:00", subject: "", faculty: "", room: "" });
  const [msg, setMsg] = useState("");

  const load = () => api.get("/timetable").then((r) => setSlots(r.data.slots)).catch(() => {});
  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/timetable", form);
      setForm({ ...form, subject: "", faculty: "", room: "" });
      setMsg("Slot added");
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  };

  const remove = async (id) => {
    await api.delete("/timetable/" + id);
    load();
  };

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">Timetable</h3>
      {role === "admin" && (
        <form onSubmit={add} className="mb-6 grid gap-3 rounded-xl bg-white p-6 shadow sm:grid-cols-3">
          <select name="day" value={form.day} onChange={change} className="rounded-lg border p-2">
            {days.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <input name="startTime" type="time" value={form.startTime} onChange={change} className="rounded-lg border p-2" required />
          <input name="endTime" type="time" value={form.endTime} onChange={change} className="rounded-lg border p-2" required />
          <input name="subject" value={form.subject} onChange={change} placeholder="Subject" className="rounded-lg border p-2" required />
          <input name="faculty" value={form.faculty} onChange={change} placeholder="Faculty name" className="rounded-lg border p-2" />
          <input name="room" value={form.room} onChange={change} placeholder="Room" className="rounded-lg border p-2" />
          <button className="rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 sm:col-span-3">Add Slot</button>
          {msg && <p className="text-sm text-indigo-700 sm:col-span-3">{msg}</p>}
        </form>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {days.map((d) => {
          const list = slots.filter((s) => s.day === d);
          return (
            <div key={d} className="rounded-xl bg-white p-4 shadow">
              <p className="mb-2 font-semibold text-indigo-700">{d}</p>
              {list.length === 0 && <p className="text-sm text-slate-400">No classes</p>}
              {list.map((s) => (
                <div key={s._id} className="flex items-center justify-between border-t py-2 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{s.startTime} - {s.endTime} | {s.subject}</p>
                    <p className="text-slate-500">{s.faculty} {s.room && "| Room " + s.room}</p>
                  </div>
                  {role === "admin" && <button onClick={() => remove(s._id)} className="text-red-600">Delete</button>}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
