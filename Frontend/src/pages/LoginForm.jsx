import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const url = mode === "login" ? "/auth/login" : "/auth/register";
      const body = mode === "login" ? { email, password } : { name, email, password };
      const { data } = await api.post(url, body);
      login(data.token, data.user);
      navigate("/" + data.user.role);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server");
    }
  };

  const switchMode = () => {
    setError("");
    setMode(mode === "login" ? "register" : "login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 to-blue-500">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-10 w-full max-w-sm">
        <h1 className="text-3xl font-bold text-indigo-700 text-center">SmartCampus AI</h1>
        <p className="mt-1 mb-6 text-center text-slate-500">
          {mode === "login" ? "Sign in to continue" : "Create your account"}
        </p>
        {error && <p className="mb-4 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
        {mode === "register" && (
          <input className="mb-3 w-full rounded-lg border border-slate-300 p-3" type="text"
            placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        )}
        <input className="mb-3 w-full rounded-lg border border-slate-300 p-3" type="email"
          placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="mb-5 w-full rounded-lg border border-slate-300 p-3" type="password"
          placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700">
          {mode === "login" ? "Login" : "Create Account"}
        </button>
        <p className="mt-4 text-center text-sm text-slate-500">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <button type="button" onClick={switchMode} className="font-semibold text-indigo-600 hover:underline">
            {mode === "login" ? "Create account" : "Login"}
          </button>
        </p>
      </form>
    </div>
  );
}