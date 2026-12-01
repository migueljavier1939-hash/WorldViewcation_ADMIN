import { FEEDBACK_COLUMNS, toFeedback } from "../../../_lib/feedback";
import type { FeedbackRow } from "../../../_lib/feedback";

interface Env {
  DB: D1Database;
  BUCKET?: R2Bucket;
  PUBLIC_IMAGE_BASE?: string;
}

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB
    .prepare(`SELECT ${FEEDBACK_COLUMNS} FROM feedback ORDER BY id DESC`)
    .all<FeedbackRow>();
  return Response.json(results.map(toFeedback));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid form data." }, { status: 400 });
  }

  const guest = String(form.get("guest") ?? "").trim();
  const comment = String(form.get("comment") ?? "").trim();
  const rating = Number(form.get("rating"));

  if (!guest || guest.length > 100) {
    return Response.json({ error: "Please enter the guest's name (up to 100 characters)." }, { status: 400 });
  }
  if (!comment || comment.length > 2000) {
    return Response.json({ error: "Please enter the comment (up to 2000 characters)." }, { status: 400 });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: "Please choose a rating from 1 to 5." }, { status: 400 });
  }

  let screenshotUrl: string | null = null;
  const shot = form.get("screenshot");
  if (shot instanceof File && shot.size > 0) {
    const ext = TYPES[shot.type];
    if (!ext) return Response.json({ error: "Please choose a PNG, JPG, or WEBP image." }, { status: 400 });
    if (shot.size > MAX_BYTES) return Response.json({ error: "The screenshot must be 5 MB or smaller." }, { status: 400 });
    if (!env.BUCKET || !env.PUBLIC_IMAGE_BASE) {
      return Response.json({ error: "Image storage isn't set up yet." }, { status: 500 });
    }

    const key = `feedback/${crypto.randomUUID()}.${ext}`;
    await env.BUCKET.put(key, await shot.arrayBuffer(), {
      httpMetadata: { contentType: shot.type, cacheControl: "public, max-age=31536000, immutable" },
    });
    screenshotUrl = `${env.PUBLIC_IMAGE_BASE.replace(/\/$/, "")}/${key}`;
  }

  // New feedback starts as Pending, so nothing is public until you click Publish
  const row = await env.DB
    .prepare(
      `INSERT INTO feedback (guest, rating, comment, screenshot_url, approved)
       VALUES (?1, ?2, ?3, ?4, 0)
       RETURNING ${FEEDBACK_COLUMNS}`
    )
    .bind(guest, rating, comment, screenshotUrl)
    .first<FeedbackRow>();

  return Response.json(toFeedback(row!), { status: 201 });
};