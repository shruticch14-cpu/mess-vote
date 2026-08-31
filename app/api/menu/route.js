import { NextResponse } from "next/server";
import { query, newId } from "@/lib/db";
import { getSession, getWeekOf } from "@/lib/auth";

// GET: everyone can see this week's menu options, with a vote count for each
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const weekOf = searchParams.get("weekOf") || getWeekOf();

  const options = await query(
    `SELECT m.id, m.day, m.meal_slot AS "mealSlot", m.week_of AS "weekOf", m.food_name AS "foodName",
            COALESCE(json_agg(v.id) FILTER (WHERE v.id IS NOT NULL), '[]') AS votes
     FROM menu_options m
     LEFT JOIN votes v ON v.menu_option_id = m.id
     WHERE m.week_of = $1
     GROUP BY m.id
     ORDER BY m.day ASC, m.meal_slot ASC`,
    [weekOf]
  );

  return NextResponse.json({ weekOf, options });
}

// POST: only admin (mess organizer) can add a food option to a day/meal slot
export async function POST(req) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the mess organizer can do this." }, { status: 403 });
  }

  const { day, mealSlot, foodName, weekOf } = await req.json();
  if (!day || !mealSlot || !foodName) {
    return NextResponse.json({ error: "Day, meal slot and food name are required." }, { status: 400 });
  }

  const finalWeekOf = weekOf || getWeekOf();
  const id = newId();
  await query(
    "INSERT INTO menu_options (id, day, meal_slot, week_of, food_name) VALUES ($1, $2, $3, $4, $5)",
    [id, day, mealSlot, finalWeekOf, foodName]
  );

  // Core business flow piece: if any student marked this food as a favorite,
  // notify them the moment it gets scheduled.
  const favoriters = await query(
    "SELECT user_id FROM favorites WHERE LOWER(food_name) = LOWER($1)",
    [foodName]
  );
  for (const f of favoriters) {
    await query(
      "INSERT INTO notifications (id, user_id, message) VALUES ($1, $2, $3)",
      [newId(), f.user_id, `Good news! Your favorite "${foodName}" is scheduled for ${day} ${mealSlot} this week.`]
    );
  }

  return NextResponse.json({ id, day, mealSlot, weekOf: finalWeekOf, foodName, votes: [] });
}
