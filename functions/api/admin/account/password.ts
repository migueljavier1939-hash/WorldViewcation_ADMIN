import { verifyPassword, hashPassword, createSessionCookie } from "../../../_lib/auth";
import type { Env } from "../../../_lib/auth";

const MAX_FAILS = 5;
const WINDOW_SECONDS = 15 * 60;

export const onRequestPost: PagesFunction<Env> = async ({ request, env, data }) => {
  const id = Number(data.adminId);
  const key = `pw:${id}`; // shares the login_attempts table, kept apart from IP addresses
  const now = Math.floor(Date.now() / 1000);
  const since = now - WINDOW_SECONDS;

  await env.DB.prepare("DELETE FROM login_attempts WHERE attempted_at < ?1").bind(since).run();
  const row = await env.DB
    .prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ?1 AND attempted_at >= ?2")
    .bind(key, since)
    .first<{ n: number }>();
  if ((row?.n ?? 0) >= MAX_FAILS) {
    return Response.json({ error: "Too many wrong attempts. Please try again in 15 minutes." }, { status: 429 });
  }

  let body: { current?: string; next?: string } = {};
  try {
    body = await request.json();
  } catch {}
  const current = typeof body.current === "string" ? body.current : "";
  const next = typeof body.next === "string" ? body.next : "";

  if (!current || !next) return Response.json({ error: "Please fill in all fields." }, { status: 400 });
  if (next.length < 10) return Response.json({ error: "The new password must be at least 10 characters." }, { status: 400 });
  if (next.length > 128) return Response.json({ error: "The new password is too long (128 characters at most)." }, { status: 400 });
  if (next === current) return Response.json({ error: "The new password must be different from the current one." }, { status: 400 });

  const admin = await env.DB
    .prepare("SELECT password_hash FROM admins WHERE id = ?1")
    .bind(id)
    .first<{ password_hash: string }>();

  if (!admin || !(await verifyPassword(current, admin.password_hash))) {
    await env.DB.prepare("INSERT INTO login_attempts (ip, attempted_at) VALUES (?1, ?2)").bind(key, now).run();
    return Response.json({ error: "The current password is incorrect." }, { status: 400 });
  }

  await env.DB
    .prepare("UPDATE admins SET password_hash = ?1, pw_changed_at = ?2 WHERE id = ?3")
    .bind(await hashPassword(next), now, id)
    .run();
  await env.DB.prepare("DELETE FROM login_attempts WHERE ip = ?1").bind(key).run();

  // Other devices are now signed out; this one gets a fresh session so you stay logged in
  return Response.json({ ok: true }, { headers: { "Set-Cookie": await createSessionCookie(env, id) } });
};