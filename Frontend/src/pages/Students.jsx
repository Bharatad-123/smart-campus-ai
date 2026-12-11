import { useEffect, useState } from "react";
import api from "../services/api";

const empty = { name: "", rollNo: "", email: "", department: "", year: 1 };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/students");
      setStudents(data.students);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot load students");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) await api.put(`/students/${editId}`, form);
      else await api.post("/students", form);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const edit = (s) => {
    setEditId(s._id);
    setForm({ name: s.name, rollNo: s.rollNo, email: s.email || "", department: s.department || "", year: s.year || 1 });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    await api.delete(`/students/${id}`);
    load();
  };

  const input = "rounded-lg border border-slate-300 p-2";

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Students</h1>

      <form onSubmit={submit} className="mb-6 grid grid-cols-1 gap-3 rounded-xl bg-white p-5 shadow sm:grid-cols-2 lg:grid-cols-6">
        <input className={input} name="name" placeholder="Name" value={form.name} onChange={change} required />
        <input className={input} name="rollNo" placeholder="Roll No" value={form.rollNo} onChange={change} required />
        <input className={input} name="email" type="email" placeholder="Email" value={form.email} onChange={change} />
        <input className={input} name="department" placeholder="Department" value={form.department} onChange={change} />
        <input className={input} name="year" type="number" min="1" max="6" placeholder="Year" value={form.year} onChange={change} />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
          {editId ? "Update" : "Add"}
        </button>
      </form>

      {error && <p className="mb-4 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-sm text-slate-500">
            <tr>
              <th className="p-3">Roll No</th>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Department</th>
              <th className="p-3">Year</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-3">{s.rollNo}</td>
                <td className="p-3">{s.name}</td>
                <td className="p-3">{s.email}</td>
                <td className="p-3">{s.department}</td>
                <td className="p-3">{s.year}</td>
                <td className="space-x-2 p-3">
                  <button onClick={() => edit(s)} className="text-indigo-600">Edit</button>
                  <button onClick={() => remove(s._id)} className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr><td colSpan="6" className="p-6 text-center text-slate-400">No students yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
