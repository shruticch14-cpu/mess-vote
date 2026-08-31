import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import NavBar from "@/components/NavBar";
import RequestsBoard from "./RequestsBoard";

export default async function RequestsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <>
      <NavBar user={session} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-orange-800 mb-1">Salad Bar — Request a Food</h1>
        <p className="text-zinc-600 mb-6">Type any food you wish the mess would make. If the organizer decides to cook it, you'll get notified.</p>
        <RequestsBoard />
      </main>
    </>
  );
}
