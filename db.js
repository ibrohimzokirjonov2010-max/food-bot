import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import * as seed from './menu.js';

const dir = process.env.DATA_DIR || new URL('./data', import.meta.url).pathname;
export const uploads = dir + '/uploads';
fs.mkdirSync(uploads, { recursive: true });
export const db = new DatabaseSync(dir + '/bot.db');
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY, sort INTEGER, available INTEGER DEFAULT 1, photo TEXT, data TEXT);
CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT, phone TEXT, lang TEXT, state TEXT);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE, ikey TEXT UNIQUE, tg INTEGER, lang TEXT, name TEXT, phone TEXT,
 type TEXT, address TEXT, lat REAL, lng REAL, comment TEXT, pay TEXT, items TEXT, subtotal INTEGER, fee INTEGER, total INTEGER, status TEXT DEFAULT 'new', rating INTEGER, created INTEGER);
CREATE TABLE IF NOT EXISTS feedback(id INTEGER PRIMARY KEY, tg INTEGER, text TEXT, created INTEGER);`);
const get = db.prepare('SELECT v FROM kv WHERE k=?'), put = db.prepare('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v');
if (!get.get('settings')) {
  put.run('settings', JSON.stringify(seed.settings));
  const ins = db.prepare('INSERT INTO products(id,sort,data) VALUES(?,?,?)');
  seed.products.forEach((p, i) => ins.run(p.id, i, JSON.stringify(p)));
}
export const settings = () => ({ ...seed.settings, ...JSON.parse(get.get('settings').v) });
export const saveSettings = s => put.run('settings', JSON.stringify(s));
export const categories = seed.categories;
export const products = () => db.prepare('SELECT * FROM products ORDER BY sort').all().map(r => ({ ...JSON.parse(r.data), available: !!r.available, photo: r.photo }));
export const user = id => db.prepare('SELECT * FROM users WHERE id=?').get(id);
export function saveUser(id, f) {
  db.prepare('INSERT OR IGNORE INTO users(id) VALUES(?)').run(id);
  for (const k of ['name', 'phone', 'lang', 'state']) if (k in f) db.prepare(`UPDATE users SET ${k}=? WHERE id=?`).run(f[k], id);
}
export const order = id => { const o = db.prepare('SELECT * FROM orders WHERE id=?').get(id); return o && { ...o, items: JSON.parse(o.items) }; };
