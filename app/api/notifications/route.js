import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ notifications: [] });
  const notifications = await query(
    `SELECT id, message, read, created_at AS "createdAt"
     FROM notifications WHERE user_id = $1 ORDER BY created_at DESC`,
    [session.id]
  );
  return NextResponse.json({ notifications });
}
