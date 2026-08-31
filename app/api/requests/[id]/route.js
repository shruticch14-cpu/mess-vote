import { NextResponse } from "next/server";
import { query, newId } from "@/lib/db";
import { getSession } from "@/lib/auth";

// PATCH: admin marks a request "planned" (we're making it!) or "rejected" -> notifies the student
export async function PATCH(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the mess organizer can do this." }, { status: 403 });
  }
  const { id } = await params;
  const { status } = await req.json();
  if (!["pending", "planned", "rejected"].includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const rows = await query("UPDATE food_requests SET status = $1 WHERE id = $2 RETURNING *", [status, id]);
  const updated = rows[0];

  if (status === "planned" && updated) {
    await query(
      "INSERT INTO notifications (id, user_id, message) VALUES ($1, $2, $3)",
      [newId(), updated.user_id, `Great news! Your request for "${updated.food_name}" is actually being made this week.`]
    );
  }

  return NextResponse.json({ ok: true });
}

// DELETE: student can withdraw their own request while it's still pending
export async function DELETE(req, { params }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  const { id } = await params;

  const rows = await query("SELECT * FROM food_requests WHERE id = $1", [id]);
  const reqItem = rows[0];
  if (!reqItem || (reqItem.user_id !== session.id && session.role !== "admin")) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  await query("DELETE FROM food_requests WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
