"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NavBar({ user }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="w-full bg-orange-600 text-white shadow">
      <div className="max-w-3xl mx-auto flex items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="font-bold text-lg">🍛 Mess Vote</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/dashboard">This Week</Link>
          <Link href="/favorites">Favorites</Link>
          <Link href="/requests">Requests</Link>
          <Link href="/notifications">Notifications</Link>
          {user?.role === "admin" && <Link href="/admin" className="font-semibold underline">Admin</Link>}
          <button onClick={handleLogout} className="bg-orange-800 px-3 py-1 rounded">Logout</button>
        </div>
      </div>
    </nav>
  );
}
