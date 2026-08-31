import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

// PUT: admin edits a menu option's food name
export async function PUT(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the mess organizer can do this." }, { status: 403 });
  }
  const { id } = await params;
  const { foodName } = await req.json();
  await query("UPDATE menu_options SET food_name = $1 WHERE id = $2", [foodName, id]);
  return NextResponse.json({ ok: true });
}

// DELETE: admin removes a menu option (and its votes go with it)
export async function DELETE(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the mess organizer can do this." }, { status: 403 });
  }
  const { id } = await params;
  await query("DELETE FROM menu_options WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
