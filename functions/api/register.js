import { jsonResponse, hashPassword, randomToken } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  try {
    const { username, password } = await request.json();
    if (!username || !password || password.length < 4) {
      return jsonResponse({ error: "Usuário e senha (mínimo 4 caracteres) são obrigatórios." }, 400);
    }
    const uname = username.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,30}$/.test(uname)) {
      return jsonResponse({ error: "Usuário deve ter 3-30 letras, números, ponto, - ou _." }, 400);
    }

    const existing = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(uname).first();
    if (existing) {
      return jsonResponse({ error: "Esse usuário já existe. Tente entrar, ou escolha outro nome." }, 409);
    }

    const { salt, hash } = await hashPassword(password);
    const result = await env.DB.prepare(
      "INSERT INTO users (username, salt, password_hash) VALUES (?, ?, ?)"
    )
      .bind(uname, salt, hash)
      .run();
    const userId = result.meta.last_row_id;

    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").bind(token, userId).run();

    return jsonResponse({ token, username: uname });
  } catch (e) {
    return jsonResponse({ error: "Erro ao criar conta. Tente novamente." }, 500);
  }
}
