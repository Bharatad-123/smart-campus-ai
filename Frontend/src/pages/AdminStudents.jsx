import { useEffect, useState } from "react";
import api from "../services/api";

export default function AdminStudents() {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "123456", rollNo: "", course: "", semester: 1 });
  const [msg, setMsg] = useState("");

  const load = async () => {
    const c = await api.get("/courses");
    const s = await api.get("/students");
    setCourses(c.data.courses);
    setStudents(s.data.students);
    if (c.data.courses.length && !form.course) setForm((f) => ({ ...f, course: c.data.courses[0]._id }));
  };

  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/students", form);
      setMsg("Student added");
      setForm({ ...form, name: "", email: "", rollNo: "" });
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">Students</h3>
      <form onSubmit={submit} className="grid gap-3 rounded-xl bg-white p-6 shadow sm:grid-cols-2">
        <input name="name" value={form.name} onChange={change} placeholder="Name" className="rounded-lg border p-2" required />
        <input name="email" type="email" value={form.email} onChange={change} placeholder="Email" className="rounded-lg border p-2" required />
        <input name="rollNo" value={form.rollNo} onChange={change} placeholder="Roll No" className="rounded-lg border p-2" required />
        <input name="password" value={form.password} onChange={change} placeholder="Password" className="rounded-lg border p-2" required />
        <select name="course" value={form.course} onChange={change} className="rounded-lg border p-2" required>
          {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input name="semester" type="number" min="1" max="8" value={form.semester} onChange={change} className="rounded-lg border p-2" />
        <button className="rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 sm:col-span-2">Add Student</button>
        {msg && <p className="text-sm text-indigo-700 sm:col-span-2">{msg}</p>}
      </form>

      <table className="mt-6 w-full overflow-hidden rounded-xl bg-white text-left shadow">
        <thead className="bg-slate-100 text-sm text-slate-600">
          <tr><th className="p-3">Roll No</th><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Course</th><th className="p-3">Sem</th></tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s._id} className="border-t">
              <td className="p-3">{s.rollNo}</td>
              <td className="p-3">{s.user?.name}</td>
              <td className="p-3">{s.user?.email}</td>
              <td className="p-3">{s.course?.name}</td>
              <td className="p-3">{s.semester}</td>
            </tr>
          ))}
          {students.length === 0 && <tr><td className="p-3 text-slate-400" colSpan="5">No students yet</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
