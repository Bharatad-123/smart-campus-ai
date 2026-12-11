import { useEffect, useState } from "react";
import api from "../services/api";

const empty = { name: "", employeeId: "", email: "", department: "", designation: "" };

export default function Faculty() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/faculty");
      setList(data.faculty);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot load faculty");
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
      if (editId) await api.put(`/faculty/${editId}`, form);
      else await api.post("/faculty", form);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const edit = (f) => {
    setEditId(f._id);
    setForm({
      name: f.name,
      employeeId: f.employeeId,
      email: f.email || "",
      department: f.department || "",
      designation: f.designation || "",
    });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this faculty member?")) return;
    await api.delete(`/faculty/${id}`);
    load();
  };

  const input = "rounded-lg border border-slate-300 p-2";

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Faculty</h1>

      <form onSubmit={submit} className="mb-6 grid grid-cols-1 gap-3 rounded-xl bg-white p-5 shadow sm:grid-cols-2 lg:grid-cols-6">
        <input className={input} name="name" placeholder="Name" value={form.name} onChange={change} required />
        <input className={input} name="employeeId" placeholder="Employee ID" value={form.employeeId} onChange={change} required />
        <input className={input} name="email" type="email" placeholder="Email" value={form.email} onChange={change} />
        <input className={input} name="department" placeholder="Department" value={form.department} onChange={change} />
        <input className={input} name="designation" placeholder="Designation" value={form.designation} onChange={change} />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
          {editId ? "Update" : "Add"}
        </button>
      </form>

      {error && <p className="mb-4 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-sm text-slate-500">
            <tr>
              <th className="p-3">Employee ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Department</th>
              <th className="p-3">Designation</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((f) => (
              <tr key={f._id} className="border-t">
                <td className="p-3">{f.employeeId}</td>
                <td className="p-3">{f.name}</td>
                <td className="p-3">{f.email}</td>
                <td className="p-3">{f.department}</td>
                <td className="p-3">{f.designation}</td>
                <td className="space-x-2 p-3">
                  <button onClick={() => edit(f)} className="text-indigo-600">Edit</button>
                  <button onClick={() => remove(f._id)} className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan="6" className="p-6 text-center text-slate-400">No faculty yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
