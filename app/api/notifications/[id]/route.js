import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PATCH(req, { params }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  const { id } = await params;

  const rows = await query("SELECT * FROM notifications WHERE id = $1", [id]);
  if (!rows[0] || rows[0].user_id !== session.id) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  await query("UPDATE notifications SET read = true WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
