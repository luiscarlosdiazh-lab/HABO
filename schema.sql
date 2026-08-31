-- Esquema HABO — ejecutar una sola vez para crear las tablas
-- Puedes correrlo con: turso db shell NOMBRE_DE_TU_BD < schema.sql

CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  nota TEXT DEFAULT '',
  precio INTEGER NOT NULL,
  categoria TEXT NOT NULL,
  agotado INTEGER NOT NULL DEFAULT 0  -- 0 = disponible, 1 = agotado
);

CREATE TABLE IF NOT EXISTS servicios (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  descripcion TEXT DEFAULT '',
  icono TEXT DEFAULT '🧰',
  imagen TEXT DEFAULT '',
  whatsapp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  torre TEXT NOT NULL,
  apto TEXT NOT NULL,
  total INTEGER NOT NULL,
  tipo_entrega TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pedido_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  producto_id INTEGER,
  nombre TEXT NOT NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario INTEGER NOT NULL
);
