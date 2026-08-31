import { NextResponse } from "next/server";
import { query, newId } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET: students see only their own requests; admin sees everyone's (the "salad bar" suggestion inbox)
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ requests: [] });

  const requests = session.role === "admin"
    ? await query(
        `SELECT r.id, r.food_name AS "foodName", r.note, r.status, r.created_at AS "createdAt",
                json_build_object('name', u.name) AS "user"
         FROM food_requests r JOIN users u ON u.id = r.user_id
         ORDER BY r.created_at DESC`
      )
    : await query(
        `SELECT id, food_name AS "foodName", note, status, created_at AS "createdAt"
         FROM food_requests WHERE user_id = $1 ORDER BY created_at DESC`,
        [session.id]
      );

  return NextResponse.json({ requests });
}

// POST: a student types a food request, it goes to the mess organizer
export async function POST(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { foodName, note } = await req.json();
  if (!foodName) return NextResponse.json({ error: "Please type a food name." }, { status: 400 });

  const id = newId();
  await query(
    "INSERT INTO food_requests (id, user_id, food_name, note) VALUES ($1, $2, $3, $4)",
    [id, session.id, foodName, note || null]
  );
  return NextResponse.json({ id, foodName, note, status: "pending" });
}
