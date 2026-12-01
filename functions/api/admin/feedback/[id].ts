import { FEEDBACK_COLUMNS, toFeedback } from "../../../_lib/feedback";
import type { FeedbackRow } from "../../../_lib/feedback";

interface Env {
  DB: D1Database;
  BUCKET?: R2Bucket;
  PUBLIC_IMAGE_BASE?: string;
}

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
  const id = Number(String(params.id));
  if (!Number.isInteger(id)) return Response.json({ error: "Bad id." }, { status: 400 });

  let body: { approved?: boolean } = {};
  try {
    body = await request.json();
  } catch {}
  if (typeof body.approved !== "boolean") {
    return Response.json({ error: "Missing 'approved' value." }, { status: 400 });
  }

  const row = await env.DB
    .prepare(`UPDATE feedback SET approved = ?1 WHERE id = ?2 RETURNING ${FEEDBACK_COLUMNS}`)
    .bind(body.approved ? 1 : 0, id)
    .first<FeedbackRow>();
  if (!row) return Response.json({ error: "Feedback not found." }, { status: 404 });

  return Response.json(toFeedback(row));
};

export const onRequestDelete: PagesFunction<Env> = async ({ env, params }) => {
  const id = Number(String(params.id));
  if (!Number.isInteger(id)) return Response.json({ error: "Bad id." }, { status: 400 });

  const row = await env.DB
    .prepare("SELECT screenshot_url FROM feedback WHERE id = ?1")
    .bind(id)
    .first<{ screenshot_url: string | null }>();
  if (!row) return Response.json({ error: "Feedback not found." }, { status: 404 });

  await env.DB.prepare("DELETE FROM feedback WHERE id = ?1").bind(id).run();
  await env.DB.prepare("DELETE FROM feedback_votes WHERE feedback_id = ?1").bind(id).run();

  // Also remove the uploaded screenshot from R2 (only files under feedback/)
  const base = env.PUBLIC_IMAGE_BASE?.replace(/\/$/, "");
  if (env.BUCKET && base && row.screenshot_url?.startsWith(`${base}/feedback/`)) {
    await env.BUCKET.delete(row.screenshot_url.slice(base.length + 1));
  }

  return Response.json({ ok: true });
};