import { useEffect, useState } from "react";
import api from "../services/api";

function AdminFees() {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [form, setForm] = useState({ student: "", title: "Semester Fee", amount: "", dueDate: "" });
  const [msg, setMsg] = useState("");

  const load = async () => {
    const s = await api.get("/students");
    setStudents(s.data.students);
    setForm((f) => ({ ...f, student: f.student || s.data.students[0]?._id || "" }));
    const r = await api.get("/fees");
    setFees(r.data.fees);
  };
  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/fees", { ...form, amount: Number(form.amount) });
      setForm({ ...form, amount: "" });
      setMsg("Fee added");
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  };

  const pay = async (id) => {
    const amount = window.prompt("Amount received (Rs):");
    if (!amount) return;
    try {
      await api.put("/fees/" + id + "/pay", { amount: Number(amount) });
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">Fee Management</h3>
      <form onSubmit={add} className="grid gap-3 rounded-xl bg-white p-6 shadow sm:grid-cols-2">
        <select name="student" value={form.student} onChange={change} className="rounded-lg border p-2" required>
          {students.map((s) => <option key={s._id} value={s._id}>{s.rollNo} - {s.user?.name}</option>)}
        </select>
        <input name="title" value={form.title} onChange={change} placeholder="Fee title" className="rounded-lg border p-2" required />
        <input name="amount" type="number" value={form.amount} onChange={change} placeholder="Amount (Rs)" className="rounded-lg border p-2" required />