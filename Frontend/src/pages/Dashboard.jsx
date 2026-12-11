export default function Dashboard() {
  const cards = [
    { label: "Students", value: "0" },
    { label: "Faculty", value: "0" },
    { label: "Courses", value: "0" },
    { label: "Attendance", value: "0%" },
  ];
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl bg-white p-6 shadow">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-2 text-3xl font-bold text-indigo-700">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
