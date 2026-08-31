"use client";
import { useEffect, useState } from "react";

export default function NotificationsBoard() {
  const [notifications, setNotifications] = useState([]);

  async function load() {
    const data = await fetch("/api/notifications").then((r) => r.json());
    setNotifications(data.notifications || []);
  }

  useEffect(() => { load(); }, []);

  async function markRead(id) {
    await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    load();
  }

  return (
    <div className="flex flex-col gap-2">
      {notifications.length === 0 && <p className="text-zinc-500 text-sm">No notifications yet.</p>}
      {notifications.map((n) => (
        <div
          key={n.id}
          onClick={() => !n.read && markRead(n.id)}
          className={`rounded-lg shadow p-3 text-sm cursor-pointer ${n.read ? "bg-white text-zinc-500" : "bg-orange-100 font-medium text-orange-900"}`}
        >
          {n.message}
        </div>
      ))}
    </div>
  );
}
