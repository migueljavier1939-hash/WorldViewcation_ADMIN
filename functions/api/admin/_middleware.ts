import { getAdminId } from "../../_lib/auth";
import type { Env } from "../../_lib/auth";

// Runs before every route under /api/admin/. Anything without a valid session is rejected,
// and the routes below it can read who is signed in from context.data.adminId.
export const onRequest: PagesFunction<Env> = async (context) => {
  const id = await getAdminId(context.request, context.env);
  if (id === null) return Response.json({ error: "Unauthorized" }, { status: 401 });
  context.data.adminId = id;
  return context.next();
};