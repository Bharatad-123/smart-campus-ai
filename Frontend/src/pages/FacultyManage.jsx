import { useEffect, useState } from "react";
import api from "../services/api";

export default function FacultyManage() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "123456" });
  const [msg, setMsg] = useState("");

  const load = () => api.get("/faculty").then((r) => setList(r.data.faculty)).catch(() => {});
  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/faculty", form);
      setForm({ ...form, name: "", email: "" });
      setMsg("Faculty added");
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">Faculty Management</h3>
      <form onSubmit={add} className="grid gap-3 rounded-xl bg-white p-6 shadow sm:grid-cols-3">
        <input name="name" value={form.name} onChange={change} placeholder="Name" className="rounded-lg border p-2" required />
        <input name="email" type="email" value={form.email} onChange={change} placeholder="Email" className="rounded-lg border p-2" required />
        <input name="password" value={form.password} onChange={change} placeholder="Password" className="rounded-lg border p-2" required />
        <button className="rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 sm:col-span-3">Add Faculty</button>
        {msg && <p className="text-sm text-indigo-700 sm:col-span-3">{msg}</p>}
      </form>
      <table className="mt-6 w-full overflow-hidden rounded-xl bg-white text-left shadow">
        <thead className="bg-slate-100 text-sm text-slate-600">
          <tr><th className="p-3">Name</th><th className="p-3">Email</th></tr>
        </thead>
        <tbody>
          {list.map((f) => (
            <tr key={f._id} className="border-t"><td className="p-3">{f.name}</td><td className="p-3">{f.email}</td></tr>
          ))}
          {list.length === 0 && <tr><td className="p-3 text-slate-400" colSpan="2">No faculty yet</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
