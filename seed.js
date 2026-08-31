// Carga los productos y servicios actuales del catálogo en la base de datos.
// Se corre UNA sola vez (o cada vez que quieras reemplazar todo el catálogo desde cero):
//   node seed.js

import 'dotenv/config';
import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN
});

const productos = [
  { id: 1,  nombre: "Coca-Cola 1.75L",             nota: "Bien fría",   precio: 8000, categoria: "Bebidas frías" },
  { id: 2,  nombre: "Quatro 1.75L",                nota: "Bien fría",   precio: 6300, categoria: "Bebidas frías" },
  { id: 3,  nombre: "Colombiana 1.75L",            nota: "Bien fría",   precio: 6300, categoria: "Bebidas frías" },
  { id: 4,  nombre: "Manzana Postobón 1.75L",      nota: "Bien fría",   precio: 6300, categoria: "Bebidas frías" },
  { id: 5,  nombre: "Ginger 1.75L",                nota: "Bien fría",   precio: 6300, categoria: "Bebidas frías" },
  { id: 6,  nombre: "Pony Malta 2L",               nota: "Bien fría",   precio: 8300, categoria: "Bebidas frías" },
  { id: 7,  nombre: "Bonice doble sabor Fresa/Mora azul", nota: "",     precio: 1100, categoria: "Helados" },
  { id: 8,  nombre: "Bonice Maracuyá",             nota: "",            precio: 1100, categoria: "Helados" },
  { id: 9,  nombre: "Cerveza Águila 269cm³",       nota: "Lata",        precio: 3000, categoria: "Cervezas" },
  { id: 10, nombre: "DeTodito Natural",            nota: "Paquete 45g", precio: 3200, categoria: "Snacks" },
  { id: 11, nombre: "DeTodito Mix",                nota: "Paquete 45g", precio: 3200, categoria: "Snacks" },
  { id: 12, nombre: "DeTodito BBQ",                nota: "Paquete 45g", precio: 3200, categoria: "Snacks" },
  { id: 13, nombre: "Papas Margarita Pollo",       nota: "Paquete 25g", precio: 1600, categoria: "Snacks" },
  { id: 14, nombre: "Papas Margarita Natural",     nota: "Paquete 25g", precio: 1600, categoria: "Snacks" },
  { id: 15, nombre: "Choclitos Limón",             nota: "Paquete 27g", precio: 1600, categoria: "Snacks" },
  { id: 16, nombre: "Choclitos Picante",           nota: "Paquete 27g", precio: 1600, categoria: "Snacks" },
  { id: 17, nombre: "Chetos",                      nota: "Paquete 15g", precio: 1500, categoria: "Snacks" },
  { id: 18, nombre: "Chetos Boliqueso",            nota: "Paquete 20g", precio: 1600, categoria: "Snacks" },
  { id: 19, nombre: "Chetos Trissitos",            nota: "Paquete 20g", precio: 1600, categoria: "Snacks" },
  { id: 20, nombre: "Cheese Tris",                 nota: "Paquete 42g", precio: 2000, categoria: "Snacks" },
  { id: 21, nombre: "Gudiz",                       nota: "Paquete 28g", precio: 1500, categoria: "Snacks" },
  { id: 22, nombre: "Galleta Brinki",              nota: "Paquete x6",  precio: 1500, categoria: "Snacks" },
  { id: 23, nombre: "Galleta Happy Black",         nota: "Paquete x4",  precio: 1300, categoria: "Snacks" },
  { id: 24, nombre: "Bon Bon Bum",                 nota: "Surtido",     precio: 600,  categoria: "Snacks" }
];

const servicios = [
  { id: 1, nombre: "Costura y arreglos de ropa", descripcion: "Dobladillos, cierres, ajustes y arreglos generales de ropa a domicilio.", icono: "🧵", imagen: "", whatsapp: "573000000001" },
  { id: 2, nombre: "Eléctrico residencial", descripcion: "Instalación de bombillos, tomas, breakers y revisiones eléctricas menores.", icono: "💡", imagen: "", whatsapp: "573000000002" },
  { id: 3, nombre: "Venta de artículos varios", descripcion: "Productos de segunda y nuevos: hogar, tecnología y más, publicados por vecinos.", icono: "🛍️", imagen: "", whatsapp: "573000000003" }
];

async function run() {
  for (const p of productos) {
    await db.execute({
      sql: `INSERT INTO productos (id, nombre, nota, precio, categoria, agotado)
            VALUES (?, ?, ?, ?, ?, 0)
            ON CONFLICT(id) DO UPDATE SET nombre=excluded.nombre, nota=excluded.nota,
              precio=excluded.precio, categoria=excluded.categoria`,
      args: [p.id, p.nombre, p.nota, p.precio, p.categoria]
    });
  }
  for (const s of servicios) {
    await db.execute({
      sql: `INSERT INTO servicios (id, nombre, descripcion, icono, imagen, whatsapp)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET nombre=excluded.nombre, descripcion=excluded.descripcion,
              icono=excluded.icono, imagen=excluded.imagen, whatsapp=excluded.whatsapp`,
      args: [s.id, s.nombre, s.descripcion, s.icono, s.imagen, s.whatsapp]
    });
  }
  console.log(`Listo: ${productos.length} productos y ${servicios.length} servicios cargados.`);
}

run().catch(err => { console.error(err); process.exit(1); });
