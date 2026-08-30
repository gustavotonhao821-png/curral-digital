// Funções compartilhadas pelas rotas de /functions/api.
// Arquivos com "_" no início não viram rota — só ficam disponíveis para import.

export function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  return bytes;
}

// PBKDF2-SHA256, 100k iterações. Padrão razoável sem precisar de bibliotecas externas.
export async function hashPassword(password, existingSaltHex) {
  const enc = new TextEncoder();
  const salt = existingSaltHex ? hexToBytes(existingSaltHex) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return { salt: bytesToHex(salt), hash: bytesToHex(new Uint8Array(bits)) };
}

export function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function randomToken() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
}

// Lê o header Authorization: Bearer <token>, confere na tabela sessions e retorna o user_id (ou null).
export async function getUserId(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  const row = await env.DB.prepare("SELECT user_id FROM sessions WHERE token = ?").bind(token).first();
  return row ? row.user_id : null;
}

// Confere se o usuário tem acesso ACEITO a essa fazenda (dono ou cliente aceito).
export async function checkFarmAccess(env, farmId, userId) {
  const row = await env.DB.prepare(
    "SELECT role, status FROM farm_members WHERE farm_id = ? AND user_id = ?"
  )
    .bind(farmId, userId)
    .first();
  if (!row || row.status !== "accepted") return null;
  return row; // { role, status }
}

