import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query, newId } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req) {
  const { name, email, password } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, email and password are all required." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }

  const existing = await query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.length > 0) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 400 });
  }

  // The very first person to ever sign up becomes the mess organizer (admin) automatically.
  const countRows = await query("SELECT COUNT(*)::int AS count FROM users", []);
  const role = countRows[0].count === 0 ? "admin" : "student";

  const hashed = await bcrypt.hash(password, 10);
  const id = newId();
  await query(
    "INSERT INTO users (id, email, password, name, role) VALUES ($1, $2, $3, $4, $5)",
    [id, email, hashed, name, role]
  );

  const user = { id, name, email, role };
  await createSession(user);
  return NextResponse.json(user);
}
