import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("faculty@test.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      login(data.token, data.user);
      navigate("/" + data.user.role);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 to-blue-500">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-10 w-full max-w-sm">
        <h1 className="text-3xl font-bold text-indigo-700 text-center">SmartCampus AI</h1>
        <p className="mt-1 mb-6 text-center text-slate-500">Sign in to continue</p>
        {error && <p className="mb-4 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
        <input className="mb-3 w-full rounded-lg border border-slate-300 p-3" type="email"
          placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="mb-5 w-full rounded-lg border border-slate-300 p-3" type="password"
          placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700">
          Login
        </button>
        <p className="mt-4 text-center text-xs text-slate-400">
          Test: admin@test.com / faculty@test.com / student@test.com (password 123456)
        </p>
      </form>
    </div>
  );
}
