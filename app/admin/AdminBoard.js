"use client";
import { useEffect, useState } from "react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEALS = ["Lunch", "Dinner"];

export default function AdminBoard() {
  const [options, setOptions] = useState([]);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ day: "Monday", mealSlot: "Lunch", foodName: "" });
  const [error, setError] = useState("");

  async function loadData() {
    const [menuRes, reqRes] = await Promise.all([
      fetch("/api/menu").then((r) => r.json()),
      fetch("/api/requests").then((r) => r.json()),
    ]);
    setOptions(menuRes.options || []);
    setRequests(reqRes.requests || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addOption(e) {
    e.preventDefault();
    setError("");
    const existingCount = options.filter((o) => o.day === form.day && o.mealSlot === form.mealSlot).length;
    if (existingCount >= 5) {
      setError("You already have 5 options for this day and meal. Delete one first.");
      return;
    }
    const res = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setForm({ ...form, foodName: "" });
    loadData();
  }

  async function deleteOption(id) {
    await fetch(`/api/menu/${id}`, { method: "DELETE" });
    loadData();
  }

  async function updateRequestStatus(id, status) {
    await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadData();
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold text-lg text-orange-800 mb-3">Add a menu option</h2>
        <form onSubmit={addOption} className="flex flex-wrap gap-2 items-center mb-2">
          <select className="border rounded-lg px-2 py-2" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="border rounded-lg px-2 py-2" value={form.mealSlot} onChange={(e) => setForm({ ...form, mealSlot: e.target.value })}>
            {MEALS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <input
            className="border rounded-lg px-2 py-2 flex-1 min-w-[150px]"
            placeholder="Food name (e.g. Paneer Butter Masala)"
            value={form.foodName}
            onChange={(e) => setForm({ ...form, foodName: e.target.value })}
            required
          />
          <button className="bg-orange-600 text-white rounded-lg px-4 py-2">Add</button>
        </form>
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </section>

      <section className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold text-lg text-orange-800 mb-3">Current options this week</h2>
        <div className="flex flex-col gap-3">
          {DAYS.map((day) => {
            const dayOptions = options.filter((o) => o.day === day);
            if (dayOptions.length === 0) return null;
            return (
              <div key={day}>
                <p className="font-medium text-zinc-700">{day}</p>
                {MEALS.map((meal) => {
                  const mealOptions = dayOptions.filter((o) => o.mealSlot === meal);
                  if (mealOptions.length === 0) return null;
                  return (
                    <div key={meal} className="flex flex-wrap gap-2 my-1">
                      <span className="text-xs text-zinc-400 self-center">{meal}:</span>
                      {mealOptions.map((opt) => (
                        <span key={opt.id} className="bg-orange-50 border border-orange-200 rounded-lg px-2 py-1 text-sm flex items-center gap-2">
                          {opt.foodName} ({opt.votes.length} votes)
                          <button onClick={() => deleteOption(opt.id)} className="text-red-500 text-xs">✕</button>
                        </span>
                      ))}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold text-lg text-orange-800 mb-3">Student food requests (Salad Bar suggestions)</h2>
        <div className="flex flex-col gap-2">
          {requests.length === 0 && <p className="text-zinc-500 text-sm">No requests yet.</p>}
          {requests.map((r) => (
            <div key={r.id} className="flex items-center justify-between border rounded-lg px-3 py-2 text-sm">
              <div>
                <p><strong>{r.foodName}</strong> — requested by {r.user?.name || "a student"}</p>
                {r.note && <p className="text-zinc-500">{r.note}</p>}
              </div>
              <div className="flex gap-2 items-center">
                <span className="text-xs px-2 py-1 rounded bg-zinc-100">{r.status}</span>
                {r.status !== "planned" && (
                  <button onClick={() => updateRequestStatus(r.id, "planned")} className="bg-green-600 text-white text-xs px-2 py-1 rounded">We'll make it</button>
                )}
                {r.status !== "rejected" && (
                  <button onClick={() => updateRequestStatus(r.id, "rejected")} className="bg-zinc-400 text-white text-xs px-2 py-1 rounded">Decline</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
