import { jsonResponse, hashPassword, timingSafeEqual, randomToken } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  try {
    const { username, password } = await request.json();
    if (!username || !password) {
      return jsonResponse({ error: "Preencha usuário e senha." }, 400);
    }
    const uname = username.trim().toLowerCase();

    const user = await env.DB.prepare("SELECT id, salt, password_hash FROM users WHERE username = ?")
      .bind(uname)
      .first();
    if (!user) {
      return jsonResponse({ error: "Usuário ou senha incorretos." }, 401);
    }

    const { hash } = await hashPassword(password, user.salt);
    if (!timingSafeEqual(hash, user.password_hash)) {
      return jsonResponse({ error: "Usuário ou senha incorretos." }, 401);
    }

    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").bind(token, user.id).run();

    return jsonResponse({ token, username: uname });
  } catch (e) {
    return jsonResponse({ error: "Erro ao entrar. Tente novamente." }, 500);
  }
}
