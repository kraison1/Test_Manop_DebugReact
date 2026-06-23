const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'data.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL
  );
`);

if (db.prepare('SELECT COUNT(*) AS c FROM users').get().c === 0) {
  db.prepare('INSERT INTO users (username, password) VALUES (?, ?)').run('admin', '1234');
}
if (db.prepare('SELECT COUNT(*) AS c FROM products').get().c === 0) {
  const ins = db.prepare('INSERT INTO products (name, sku, price, stock) VALUES (?, ?, ?, ?)');
  ins.run('Keyboard', 'KB-001', 590, 25);
  ins.run('Mouse', 'MS-002', 290, 8);
  ins.run('Monitor', 'MN-003', 4500, 5);
}

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  // 🐛 BUG #2: ลอง login ด้วยรหัสผ่านผิด (เช่น admin / 9999) แล้วสังเกตว่าเข้าได้หรือไม่
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) return res.status(401).json({ message: 'Invalid username or password' });
  res.json({ token: 'demo-token-' + user.id, username: user.username });
});

app.get('/api/products', (req, res) => {
  res.json(db.prepare('SELECT * FROM products ORDER BY id').all());
});

app.post('/api/products', (req, res) => {
  const { name, sku, price, stock } = req.body;
  if (!name || !sku) return res.status(400).json({ message: 'name and sku are required' });
  const info = db.prepare('INSERT INTO products (name, sku, price, stock) VALUES (?, ?, ?, ?)')
    .run(name, sku, Number(price) || 0, Number(stock) || 0);
  res.status(201).json({ id: info.lastInsertRowid, name, sku, price: Number(price) || 0, stock: Number(stock) || 0 });
});

app.put('/api/products/:id', (req, res) => {
  const { name, sku, price, stock } = req.body;
  const info = db.prepare('UPDATE products SET name=?, sku=?, price=?, stock=? WHERE id=?')
    .run(name, sku, Number(price) || 0, Number(stock) || 0, req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Not found' });
  res.json({ id: Number(req.params.id), name, sku, price: Number(price) || 0, stock: Number(stock) || 0 });
});

app.delete('/api/products/:id', (req, res) => {
  const info = db.prepare('DELETE FROM products WHERE id=?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ message: 'Not found' });
  res.json({ ok: true });
});

app.listen(3001, () => console.log('API running on http://localhost:3001'));
