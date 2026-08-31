import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import NavBar from "@/components/NavBar";
import FavoritesBoard from "./FavoritesBoard";

export default async function FavoritesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <>
      <NavBar user={session} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-orange-800 mb-1">Your Favorite Foods</h1>
        <p className="text-zinc-600 mb-6">We'll notify you the moment one of these is scheduled for the week.</p>
        <FavoritesBoard />
      </main>
    </>
  );
}
