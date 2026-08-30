import { jsonResponse, getUserId, checkFarmAccess } from "./_utils.js";

const ALLOWED_FIELDS = ["animals", "supplements", "pasture", "lotes"];

export async function onRequestGet({ request, env }) {
  const userId = await getUserId(request, env);
  if (!userId) return jsonResponse({ error: "Não autenticado." }, 401);

  const url = new URL(request.url);
  const farmId = url.searchParams.get("farmId");
  if (!farmId) return jsonResponse({ error: "Informe a fazenda (farmId)." }, 400);

  const access = await checkFarmAccess(env, farmId, userId);
  if (!access) return jsonResponse({ error: "Sem acesso a essa fazenda." }, 403);

  const row = await env.DB.prepare(
    "SELECT animals, supplements, pasture, lotes FROM farm_data WHERE farm_id = ?"
  )
    .bind(farmId)
    .first();

  if (!row) return jsonResponse({ animals: [], supplements: [], pasture: [], lotes: [] });

  return jsonResponse({
    animals: JSON.parse(row.animals),
    supplements: JSON.parse(row.supplements),
    pasture: JSON.parse(row.pasture),
    lotes: JSON.parse(row.lotes),
  });
}

export async function onRequestPut({ request, env }) {
  const userId = await getUserId(request, env);
  if (!userId) return jsonResponse({ error: "Não autenticado." }, 401);

  const { farmId, field, value } = await request.json();
  if (!farmId) return jsonResponse({ error: "Informe a fazenda (farmId)." }, 400);
  if (!ALLOWED_FIELDS.includes(field)) {
    return jsonResponse({ error: "Campo inválido." }, 400);
  }

  const access = await checkFarmAccess(env, farmId, userId);
  if (!access) return jsonResponse({ error: "Sem acesso a essa fazenda." }, 403);

  await env.DB.prepare(`UPDATE farm_data SET ${field} = ?, updated_at = datetime('now') WHERE farm_id = ?`)
    .bind(JSON.stringify(value), farmId)
    .run();

  return jsonResponse({ ok: true });
}
