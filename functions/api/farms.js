import { jsonResponse, getUserId } from "./_utils.js";

// GET: lista as fazendas do usuário — as que ele é dono, as que já aceitou entrar,
// e os convites pendentes que ainda não respondeu.
export async function onRequestGet({ request, env }) {
  const userId = await getUserId(request, env);
  if (!userId) return jsonResponse({ error: "Não autenticado." }, 401);

  const { results } = await env.DB.prepare(
    `SELECT f.id, f.name, fm.role, fm.status, u.username AS owner_username
     FROM farm_members fm
     JOIN farms f ON f.id = fm.farm_id
     JOIN users u ON u.id = f.owner_user_id
     WHERE fm.user_id = ?
     ORDER BY fm.created_at DESC`
  )
    .bind(userId)
    .all();

  return jsonResponse({ farms: results || [] });
}

// POST: cria uma fazenda nova. Quem cria já vira dono (owner) com acesso aceito.
export async function onRequestPost({ request, env }) {
  const userId = await getUserId(request, env);
  if (!userId) return jsonResponse({ error: "Não autenticado." }, 401);

  const { name } = await request.json();
  if (!name || !name.trim()) {
    return jsonResponse({ error: "Dê um nome para a fazenda." }, 400);
  }

  const farm = await env.DB.prepare("INSERT INTO farms (name, owner_user_id) VALUES (?, ?)")
    .bind(name.trim(), userId)
    .run();
  const farmId = farm.meta.last_row_id;

  await env.DB.prepare(
    "INSERT INTO farm_members (farm_id, user_id, role, status) VALUES (?, ?, 'owner', 'accepted')"
  )
    .bind(farmId, userId)
    .run();

  await env.DB.prepare("INSERT INTO farm_data (farm_id) VALUES (?)").bind(farmId).run();

  return jsonResponse({ id: farmId, name: name.trim(), role: "owner", status: "accepted" });
}
