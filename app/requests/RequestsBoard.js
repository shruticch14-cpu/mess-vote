"use client";
import { useEffect, useState } from "react";

const statusColors = {
  pending: "bg-zinc-100 text-zinc-600",
  planned: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
};

export default function RequestsBoard() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ foodName: "", note: "" });

  async function load() {
    const data = await fetch("/api/requests").then((r) => r.json());
    setRequests(data.requests || []);
  }

  useEffect(() => { load(); }, []);

  async function submitRequest(e) {
    e.preventDefault();
    if (!form.foodName.trim()) return;
    await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ foodName: "", note: "" });
    load();
  }

  async function withdraw(id) {
    await fetch(`/api/requests/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={submitRequest} className="bg-white rounded-xl shadow p-4 flex flex-col gap-2">
        <input
          className="border rounded-lg px-3 py-2"
          placeholder="Food you want (e.g. Pav Bhaji)"
          value={form.foodName}
          onChange={(e) => setForm({ ...form, foodName: e.target.value })}
        />
        <input
          className="border rounded-lg px-3 py-2"
          placeholder="Optional note (e.g. once a month is fine!)"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />
        <button className="bg-orange-600 text-white rounded-lg py-2">Send Request</button>
      </form>

      <div className="flex flex-col gap-2">
        {requests.length === 0 && <p className="text-zinc-500 text-sm">You haven't requested anything yet.</p>}
        {requests.map((r) => (
          <div key={r.id} className="bg-white rounded-lg shadow p-3 flex items-center justify-between text-sm">
            <div>
              <p className="font-medium">{r.foodName}</p>
              {r.note && <p className="text-zinc-500">{r.note}</p>}
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded ${statusColors[r.status]}`}>{r.status}</span>
              {r.status === "pending" && (
                <button onClick={() => withdraw(r.id)} className="text-red-500 text-xs">Withdraw</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
