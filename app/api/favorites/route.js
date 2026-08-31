import { NextResponse } from "next/server";
import { query, newId } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ favorites: [] });
  const favorites = await query(
    `SELECT id, food_name AS "foodName" FROM favorites WHERE user_id = $1`,
    [session.id]
  );
  return NextResponse.json({ favorites });
}

export async function POST(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const { foodName } = await req.json();
  if (!foodName) return NextResponse.json({ error: "Food name is required." }, { status: 400 });

  try {
    const id = newId();
    await query("INSERT INTO favorites (id, user_id, food_name) VALUES ($1, $2, $3)", [id, session.id, foodName]);
    return NextResponse.json({ id, foodName });
  } catch {
    return NextResponse.json({ error: "You already favorited this food." }, { status: 400 });
  }
}
