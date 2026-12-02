import { toUser } from "../../../_lib/auth";
import type { AdminRow } from "../../../_lib/auth";

interface Env {
  DB: D1Database;
  BUCKET?: R2Bucket;
  PUBLIC_IMAGE_BASE?: string;
}

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env, data }) => {
  const id = Number(data.adminId);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid form data." }, { status: 400 });
  }

  const name = String(form.get("name") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  if (name.length < 2 || name.length > 100) {
    return Response.json({ error: "Please enter your name (2 to 100 characters)." }, { status: 400 });
  }
  if (phone.length > 40 || !/^[0-9+()\-\s]*$/.test(phone)) {
    return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }

  const current = await env.DB
    .prepare("SELECT photo_url FROM admins WHERE id = ?1")
    .bind(id)
    .first<{ photo_url: string | null }>();
  if (!current) return Response.json({ error: "Account not found." }, { status: 400 });

  const base = env.PUBLIC_IMAGE_BASE?.replace(/\/$/, "");
  let photoUrl = current.photo_url;

  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const ext = TYPES[photo.type];
    if (!ext) return Response.json({ error: "Please choose a PNG, JPG, or WEBP image." }, { status: 400 });
    if (photo.size > MAX_BYTES) return Response.json({ error: "The picture must be 2 MB or smaller." }, { status: 400 });
    if (!env.BUCKET || !base) return Response.json({ error: "Image storage isn't set up yet." }, { status: 500 });

    const key = `profile/${crypto.randomUUID()}.${ext}`;
    await env.BUCKET.put(key, await photo.arrayBuffer(), {
      httpMetadata: { contentType: photo.type, cacheControl: "public, max-age=31536000, immutable" },
    });
    photoUrl = `${base}/${key}`;
  } else if (form.get("removePhoto") === "1") {
    photoUrl = null;
  }

  const row = await env.DB
    .prepare(
      `UPDATE admins SET full_name = ?1, phone = ?2, photo_url = ?3 WHERE id = ?4
       RETURNING email, full_name, role, phone, photo_url`
    )
    .bind(name, phone || null, photoUrl, id)
    .first<AdminRow>();

  // Delete the old picture from storage (only files this panel uploaded, under profile/)
  if (env.BUCKET && base && current.photo_url && current.photo_url !== photoUrl && current.photo_url.startsWith(`${base}/profile/`)) {
    await env.BUCKET.delete(current.photo_url.slice(base.length + 1));
  }

  return Response.json(toUser(row!));
};