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
        <input name="dueDate" type="date" value={form.dueDate} onChange={change} className="rounded-lg border p-2" />
        <button className="rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 sm:col-span-2">Add Fee</button>
        {msg && <p className="text-sm text-indigo-700 sm:col-span-2">{msg}</p>}
      </form>
      <table className="mt-6 w-full overflow-hidden rounded-xl bg-white text-left shadow">
        <thead className="bg-slate-100 text-sm text-slate-600">
          <tr><th className="p-3">Student</th><th className="p-3">Fee</th><th className="p-3">Amount</th><th className="p-3">Paid</th><th className="p-3">Pending</th><th className="p-3"></th></tr>
        </thead>
        <tbody>
          {fees.map((f) => (
            <tr key={f._id} className="border-t">
              <td className="p-3">{f.student?.user?.name}</td>
              <td className="p-3">{f.title}</td>
              <td className="p-3">{f.amount}</td>
              <td className="p-3">{f.paid}</td>
              <td className={"p-3 font-semibold " + (f.amount - f.paid > 0 ? "text-red-600" : "text-green-600")}>{f.amount - f.paid}</td>
              <td className="p-3">{f.amount - f.paid > 0 && <button onClick={() => pay(f._id)} className="rounded bg-green-600 px-3 py-1 text-sm text-white">Record Payment</button>}</td>
            </tr>
          ))}
          {fees.length === 0 && <tr><td className="p-3 text-slate-400" colSpan="6">No fees yet</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function StudentFees() {
  const [fees, setFees] = useState([]);
  useEffect(() => {
    api.get("/my/fees").then((r) => setFees(r.data.fees)).catch(() => {});
  }, []);
  const total = fees.reduce((a, f) => a + f.amount, 0);
  const paid = fees.reduce((a, f) => a + f.paid, 0);

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">My Fees</h3>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow"><p className="text-sm text-slate-500">Total</p><p className="text-2xl font-bold text-indigo-700">Rs {total}</p></div>
        <div className="rounded-xl bg-white p-5 shadow"><p className="text-sm text-slate-500">Paid</p><p className="text-2xl font-bold text-green-600">Rs {paid}</p></div>
        <div className="rounded-xl bg-white p-5 shadow"><p className="text-sm text-slate-500">Pending</p><p className="text-2xl font-bold text-red-600">Rs {total - paid}</p></div>
      </div>
      <table className="w-full overflow-hidden rounded-xl bg-white text-left shadow">
        <thead className="bg-slate-100 text-sm text-slate-600">
          <tr><th className="p-3">Fee</th><th className="p-3">Amount</th><th className="p-3">Paid</th><th className="p-3">Due date</th></tr>
        </thead>
        <tbody>
          {fees.map((f) => (
            <tr key={f._id} className="border-t">
              <td className="p-3">{f.title}</td><td className="p-3">{f.amount}</td><td className="p-3">{f.paid}</td><td className="p-3">{f.dueDate || "-"}</td>
            </tr>
          ))}
          {fees.length === 0 && <tr><td className="p-3 text-slate-400" colSpan="4">No fees yet</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default function Fees({ role }) {
  if (role === "admin") return <AdminFees />;
  if (role === "student") return <StudentFees />;
  return null;
}
