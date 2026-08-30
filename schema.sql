-- Curral Digital — schema v2 (com fazendas e clientes)
-- Rode isso no Console de um banco D1 NOVO (não é o mesmo de antes).

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Cada fazenda pertence a um dono (owner) e pode ter vários clientes (members).
CREATE TABLE IF NOT EXISTS farms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  owner_user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (owner_user_id) REFERENCES users(id)
);

-- Quem tem acesso a cada fazenda. status 'pending' = convite ainda não aceito.
CREATE TABLE IF NOT EXISTS farm_members (
  farm_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role TEXT NOT NULL DEFAULT 'client',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (farm_id, user_id),
  FOREIGN KEY (farm_id) REFERENCES farms(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Os dados (animais, suplementos, pasto, lotes) agora pertencem à FAZENDA,
-- não a um usuário — assim todo mundo que tem acesso à fazenda vê o mesmo.
CREATE TABLE IF NOT EXISTS farm_data (
  farm_id INTEGER PRIMARY KEY,
  animals TEXT NOT NULL DEFAULT '[]',
  supplements TEXT NOT NULL DEFAULT '[]',
  pasture TEXT NOT NULL DEFAULT '[]',
  lotes TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (farm_id) REFERENCES farms(id)
);
