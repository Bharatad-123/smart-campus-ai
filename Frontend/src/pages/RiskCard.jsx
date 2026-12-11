import { useEffect, useState } from "react";
import api from "../services/api";

const colors = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
  Unknown: "bg-slate-100 text-slate-600",
};

export default function RiskCard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/my/risk").then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return null;

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">AI Academic Risk</h3>
      <div className="rounded-xl bg-white p-6 shadow">
        <span className={"rounded-full px-4 py-1 font-semibold " + colors[data.risk]}>{data.risk} risk</span>
        {data.attendance !== undefined && (
          <p className="mt-3 text-slate-500">Attendance {data.attendance}% | Average marks {data.avg_marks}%</p>
        )}
        <ul className="mt-3 list-disc pl-5 text-slate-700">
          {data.advice?.map((a, i) => <li key={i}>{a}</li>)}
        </ul>
      </div>
    </div>
  );
}
