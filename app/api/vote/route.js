import { NextResponse } from "next/server";
import { query, newId } from "@/lib/db";
import { getSession, getWeekOf } from "@/lib/auth";

// POST: a student votes for one option in a given day+mealSlot+week.
// Voting again for the same slot replaces (updates) their earlier vote.
export async function POST(req) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in to vote." }, { status: 401 });
  }

  const { menuOptionId } = await req.json();
  const options = await query("SELECT * FROM menu_options WHERE id = $1", [menuOptionId]);
  const option = options[0];
  if (!option) {
    return NextResponse.json({ error: "That menu option no longer exists." }, { status: 404 });
  }

  await query(
    `INSERT INTO votes (id, user_id, menu_option_id, day, meal_slot, week_of)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id, day, meal_slot, week_of)
     DO UPDATE SET menu_option_id = EXCLUDED.menu_option_id`,
    [newId(), session.id, option.id, option.day, option.meal_slot, option.week_of]
  );

  return NextResponse.json({ ok: true });
}

// GET: get the logged-in student's own votes for a given week
export async function GET(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ votes: [] });

  const { searchParams } = new URL(req.url);
  const weekOf = searchParams.get("weekOf") || getWeekOf();

  const votes = await query(
    `SELECT id, menu_option_id AS "menuOptionId", day, meal_slot AS "mealSlot", week_of AS "weekOf"
     FROM votes WHERE user_id = $1 AND week_of = $2`,
    [session.id, weekOf]
  );
  return NextResponse.json({ votes });
}
