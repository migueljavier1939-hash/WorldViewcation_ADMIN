import { getAdminId, toUser } from "../_lib/auth";
import type { Env, AdminRow } from "../_lib/auth";

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const id = await getAdminId(request, env);
  if (id === null) return Response.json({ error: "Not signed in" }, { status: 401 });

  const admin = await env.DB
    .prepare("SELECT email, full_name, role, phone, photo_url FROM admins WHERE id = ?1")
    .bind(id)
    .first<AdminRow>();
  if (!admin) return Response.json({ error: "Not signed in" }, { status: 401 });

  return Response.json(toUser(admin));
};