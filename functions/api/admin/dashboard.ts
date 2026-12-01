interface Env {
  DB: D1Database;
}

function parseDetails(s: string | null): Record<string, string> {
  try {
    const o = JSON.parse(s ?? "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  // "Today" and promo dates use Philippine time (UTC+8)
  const [s, r] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT
         (SELECT COUNT(*) FROM bookings WHERE date(created_at, '+8 hours') = date('now', '+8 hours')) AS today,
         (SELECT COUNT(*) FROM bookings) AS total,
         (SELECT COUNT(*) FROM bookings WHERE notified = 0) AS unsent,
         (SELECT COUNT(*) FROM promos
            WHERE is_active = 1
              AND (start_date IS NULL OR start_date <= date('now', '+8 hours'))
              AND (end_date IS NULL OR end_date >= date('now', '+8 hours'))) AS promos,
         (SELECT COUNT(*) FROM feedback WHERE approved = 1) AS feedback`
    ),
    env.DB.prepare(
      `SELECT id, name, email, phone, destination, travel_date, details, status, notified, created_at
       FROM bookings
       WHERE created_at >= datetime('now', '-7 days') OR notified = 0
       ORDER BY id DESC
       LIMIT 50`
    ),
  ]);

  const st = s.results[0] as { today: number; total: number; unsent: number; promos: number; feedback: number };

  const inquiries = (r.results as any[]).map((b) => ({
    id: b.id,
    name: b.name,
    email: b.email,
    phone: b.phone ?? "",
    destination: b.destination ?? "",
    travelDate: b.travel_date ?? "",
    details: parseDetails(b.details),
    status: b.status,
    notified: b.notified === 1,
    createdAt: String(b.created_at).replace(" ", "T") + "Z",
  }));

  return Response.json({ stats: st, inquiries });
};