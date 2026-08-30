import { jsonResponse, getUserId } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const userId = await getUserId(request, env);
  if (!userId) return jsonResponse({ error: "Não autenticado." }, 401);

  const { farmId, username } = await request.json();
  if (!farmId || !username || !username.trim()) {
    return jsonResponse({ error: "Informe a fazenda e o usuário a convidar." }, 400);
  }

  const farm = await env.DB.prepare("SELECT owner_user_id FROM farms WHERE id = ?").bind(farmId).first();
  if (!farm) return jsonResponse({ error: "Fazenda não encontrada." }, 404);
  if (farm.owner_user_id !== userId) {
    return jsonResponse({ error: "Só o dono da fazenda pode convidar clientes." }, 403);
  }

  const uname = username.trim().toLowerCase();
  const target = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(uname).first();
  if (!target) return jsonResponse({ error: "Não existe usuário com esse nome." }, 404);

  if (target.id === userId) {
    return jsonResponse({ error: "Você já é o dono dessa fazenda." }, 400);
  }

  const existing = await env.DB.prepare(
    "SELECT status FROM farm_members WHERE farm_id = ? AND user_id = ?"
  )
    .bind(farmId, target.id)
    .first();
  if (existing) {
    return jsonResponse({ error: "Esse usuário já foi convidado (ou já faz parte) dessa fazenda." }, 409);
  }

  await env.DB.prepare(
    "INSERT INTO farm_members (farm_id, user_id, role, status) VALUES (?, ?, 'client', 'pending')"
  )
    .bind(farmId, target.id)
    .run();

  return jsonResponse({ ok: true });
}
