import { jsonResponse, getUserId } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const userId = await getUserId(request, env);
  if (!userId) return jsonResponse({ error: "Não autenticado." }, 401);

  const { farmId } = await request.json();
  if (!farmId) return jsonResponse({ error: "Informe a fazenda." }, 400);

  const membership = await env.DB.prepare(
    "SELECT status FROM farm_members WHERE farm_id = ? AND user_id = ?"
  )
    .bind(farmId, userId)
    .first();
  if (!membership) return jsonResponse({ error: "Convite não encontrado." }, 404);

  await env.DB.prepare(
    "UPDATE farm_members SET status = 'accepted' WHERE farm_id = ? AND user_id = ?"
  )
    .bind(farmId, userId)
    .run();

  return jsonResponse({ ok: true });
}
