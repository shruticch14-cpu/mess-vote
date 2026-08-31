import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import NavBar from "@/components/NavBar";
import AdminBoard from "./AdminBoard";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/dashboard");

  return (
    <>
      <NavBar user={session} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-orange-800 mb-1">Mess Organizer Panel</h1>
        <p className="text-zinc-600 mb-6">Post up to 5 food options per day/meal, and review student food requests.</p>
        <AdminBoard />
      </main>
    </>
  );
}
