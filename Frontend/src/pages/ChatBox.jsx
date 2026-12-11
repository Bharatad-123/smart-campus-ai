import { useState } from "react";
import api from "../services/api";

export default function ChatBox() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! Ask me about attendance, marks, risk advice or notices." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { from: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const { data } = await api.post("/chat", { message: text });
      setMessages((m) => [...m, { from: "bot", text: data.reply }]);
    } catch (err) {
      setMessages((m) => [...m, { from: "bot", text: err.response?.data?.message || "Cannot reach the server" }]);
    }
    setBusy(false);
  };

  return (
    <div className="mt-10">
      <h3 className="mb-4 text-xl font-bold text-slate-800">AI Assistant</h3>
      <div className="rounded-xl bg-white p-4 shadow">
        <div className="mb-4 max-h-72 space-y-2 overflow-y-auto">
          {messages.map((m, i) => (
            <div key={i} className={m.from === "user" ? "text-right" : "text-left"}>
              <span className={"inline-block whitespace-pre-line rounded-xl px-4 py-2 " + (m.from === "user" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-800")}>
                {m.text}
              </span>
            </div>
          ))}
        </div>
        <form onSubmit={send} className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a question..." className="flex-1 rounded-lg border p-2" />
          <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">Send</button>
        </form>
      </div>
    </div>
  );
}
