interface Env {
  DB: D1Database;
}

const STATUSES = ["New", "In Progress", "Resolved"];

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
  const id = Number(String(params.id));
  if (!Number.isInteger(id)) return Response.json({ error: "Bad id." }, { status: 400 });

  let body: { status?: string } = {};
  try {
    body = await request.json();
  } catch {}
  if (!body.status || !STATUSES.includes(body.status)) {
    return Response.json({ error: "Invalid status." }, { status: 400 });
  }

  const row = await env.DB
    .prepare("UPDATE bookings SET status = ?1 WHERE id = ?2 RETURNING id, status")
    .bind(body.status, id)
    .first();
  if (!row) return Response.json({ error: "Inquiry not found." }, { status: 404 });

  return Response.json(row);
};