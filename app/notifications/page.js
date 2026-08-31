import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import NavBar from "@/components/NavBar";
import NotificationsBoard from "./NotificationsBoard";

export default async function NotificationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <>
      <NavBar user={session} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-orange-800 mb-1">Notifications</h1>
        <p className="text-zinc-600 mb-6">Alerts about your favorite foods and requests.</p>
        <NotificationsBoard />
      </main>
    </>
  );
}
