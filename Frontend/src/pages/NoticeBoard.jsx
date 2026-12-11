import { useEffect, useState } from "react";
import api from "../services/api";

export default function NoticeBoard({ role }) {
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({ title: "", message: "" });
  const [msg, setMsg] = useState("");

  const load = () => api.get("/notices").then(({ data }) => setNotices(data.notices)).catch(() => {});
  useEffect(() => { load(); }, []);

  const post = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/notices", form);
      setForm({ title: "", message: "" });
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  };

  const remove = async (id) => {
    await api.delete("/notices/" + id);
    load();
  };

  return (
    <div className="mt-6">
      <h3 className="mb-4 text-xl font-bold text-slate-800">Notices</h3>
      {role === "admin" && (
        <form onSubmit={post} className="mb-4 grid gap-3 rounded-xl bg-white p-6 shadow">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="rounded-lg border p-2" required />
          <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Message" className="rounded-lg border p-2" rows="3" required />
          <button className="rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700">Post Notice</button>
          {msg && <p className="text-sm text-red-600">{msg}</p>}
        </form>
      )}
      <div className="space-y-3">
        {notices.map((n) => (
          <div key={n._id} className="flex items-start justify-between rounded-xl bg-white p-4 shadow">
            <div>
              <p className="font-semibold text-indigo-700">{n.title}</p>
              <p className="text-slate-700">{n.message}</p>
              <p className="mt-1 text-xs text-slate-400">{n.postedBy} - {new Date(n.createdAt).toLocaleDateString()}</p>
            </div>
            {role === "admin" && <button onClick={() => remove(n._id)} className="text-sm text-red-600">Delete</button>}
          </div>
        ))}
        {notices.length === 0 && <p className="text-slate-400">No notices yet</p>}
      </div>
    </div>
  );
}
