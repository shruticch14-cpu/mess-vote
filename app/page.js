import Link from "next/link";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center gap-6">
      <h1 className="text-4xl font-bold text-orange-700">🍛 Mess Vote</h1>
      <p className="max-w-md text-zinc-600">
        Tired of getting food nobody asked for? Vote every week on what your mess
        actually cooks, mark your favorites, and request new dishes.
      </p>
      <div className="flex gap-4">
        <Link href="/login" className="bg-orange-600 text-white px-5 py-2 rounded-lg font-medium">Log In</Link>
        <Link href="/signup" className="bg-white border border-orange-600 text-orange-700 px-5 py-2 rounded-lg font-medium">Sign Up</Link>
      </div>
    </div>
  );
}
