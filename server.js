import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createClient } from '@libsql/client';

const app = express();
app.use(cors());
app.use(express.json());

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN
});

// ---------- Seguridad simple para el panel admin ----------
// Protege /api/admin/* con una contraseña que envías en el header x-admin-password.
// Es una protección básica, suficiente para un uso familiar/vecinal, no para datos sensibles.
function requireAdmin(req, res, next) {
  if (req.header('x-admin-password') !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Contraseña de administrador incorrecta.' });
  }
  next();
}

// ---------- Catálogo público (lo consume index.html) ----------
app.get('/api/productos', async (req, res) => {
  const result = await db.execute('SELECT * FROM productos ORDER BY categoria, id');
  res.json(result.rows);
});

app.get('/api/servicios', async (req, res) => {
  const result = await db.execute('SELECT * FROM servicios ORDER BY id');
  res.json(result.rows);
});

// ---------- Recepción de pedidos ----------
app.post('/api/pedidos', async (req, res) => {
  const { torre, apto, total, tipoEntrega, items } = req.body;
  if (!torre || !apto || !total || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Datos de pedido incompletos.' });
  }

  const pedidoResult = await db.execute({
    sql: `INSERT INTO pedidos (torre, apto, total, tipo_entrega) VALUES (?, ?, ?, ?)`,
    args: [torre, apto, total, tipoEntrega]
  });
  const pedidoId = Number(pedidoResult.lastInsertRowid);

  for (const item of items) {
    await db.execute({
      sql: `INSERT INTO pedido_items (pedido_id, producto_id, nombre, cantidad, precio_unitario)
            VALUES (?, ?, ?, ?, ?)`,
      args: [pedidoId, item.id, item.nombre, item.cantidad, item.precio]
    });
  }

  res.json({ ok: true, pedidoId });
});

// ---------- Panel admin ----------
app.get('/api/admin/pedidos', requireAdmin, async (req, res) => {
  const pedidos = await db.execute('SELECT * FROM pedidos ORDER BY id DESC LIMIT 100');
  const items = await db.execute('SELECT * FROM pedido_items ORDER BY pedido_id DESC');
  res.json({ pedidos: pedidos.rows, items: items.rows });
});

app.put('/api/admin/productos/:id', requireAdmin, async (req, res) => {
  const { agotado, precio } = req.body;
  const updates = [];
  const args = [];
  if (agotado !== undefined) { updates.push('agotado = ?'); args.push(agotado ? 1 : 0); }
  if (precio !== undefined)  { updates.push('precio = ?');  args.push(precio); }
  if (updates.length === 0) return res.status(400).json({ error: 'Nada para actualizar.' });

  args.push(req.params.id);
  await db.execute({ sql: `UPDATE productos SET ${updates.join(', ')} WHERE id = ?`, args });
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`HABO backend escuchando en el puerto ${PORT}`));
