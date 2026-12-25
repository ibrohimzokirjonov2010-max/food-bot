import http from 'node:http';
import fs from 'node:fs';
import crypto from 'node:crypto';
import * as D from './db.js';
import { isOpen, normPhone, checkInitData, priceOrder, UserError } from './logic.js';
import { notifyNew, setStatus, poll, NEXT } from './bot.js';

const PASS = process.env.ADMIN_PASSWORD || '', pub = new URL('./public/', import.meta.url).pathname;
const hits = new Map();
setInterval(() => { const t = Date.now(); for (const [k, h] of hits) if (h.until < t) hits.delete(k); }, 60000).unref();
const over = (k, max) => (hits.get(k)?.until > Date.now() ? hits.get(k).n : 0) >= max;
const hit = (k, ms) => { const h = hits.get(k); h && h.until > Date.now() ? h.n++ : hits.set(k, { n: 1, until: Date.now() + ms }); };
const ipOf = q => process.env.TRUST_PROXY === '1' ? (q.headers['x-forwarded-for'] || '').split(',').pop().trim() || q.socket.remoteAddress : q.socket.remoteAddress;
const str = (x, n) => String(x ?? '').trim().slice(0, n);
const sha = x => crypto.createHash('sha256').update(x).digest();
const read = (q, max) => new Promise((ok, no) => { let n = 0; const b = []; q.on('data', c => { n += c.length; if (n > max) { no(new UserError('too_big')); q.destroy(); } else b.push(c); }).on('end', () => { try { ok(JSON.parse(Buffer.concat(b).toString() || '{}')); } catch { no(new UserError('bad_json')); } }).on('error', no); });
const pubOrder = o => ({ id: o.id, token: o.token, status: o.status, type: o.type, total: o.total, fee: o.fee, created: o.created, items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items });
const names = x => ({ uz: str(x?.uz, 300), ru: str(x?.ru, 300), en: str(x?.en, 300) });
const int = (x, max = 1e8) => { if (!Number.isInteger(x) || x < 0 || x > max) throw new UserError('bad_number'); return x; };

const api = {
  'GET /api/menu': () => { const s = D.settings(); return { settings: s, isOpen: isOpen(s), categories: D.categories, products: D.products() }; },
  'POST /api/me': (b, tu) => tu ? { name: D.user(tu.id)?.name || tu.first_name, phone: D.user(tu.id)?.phone || '' } : {},
  'POST /api/orders/list': (b, tu) => {
    const tk = (Array.isArray(b.tokens) ? b.tokens : []).slice(0, 30).map(String);
    return D.db.prepare(`SELECT * FROM orders WHERE token IN (${tk.map(() => '?').join(',') || 'NULL'}) OR (tg IS NOT NULL AND tg=?) ORDER BY id DESC LIMIT 30`).all(...tk, tu?.id ?? -1).map(pubOrder);
  },
  'POST /api/orders': (b, tu, ip) => {
    const s = D.settings(), ikey = str(b.key, 64);
    if (ikey.length < 16) throw new UserError('bad_json');
    const old = D.db.prepare('SELECT * FROM orders WHERE ikey=?').get(ikey);
    if (old) return pubOrder(old); // ikki marta bosilsa ham bitta buyurtma
    if (over('o' + ip, 5)) throw new UserError('too_many');
    if (!isOpen(s)) throw new UserError('closed');
    const phone = normPhone(b.phone), name = str(b.name, 60), address = str(b.address, 300);
    if (!name) throw new UserError('name');
    if (!phone) throw new UserError('phone');
    if (b.type === 'delivery' && address.length < 5) throw new UserError('address');
    const r = priceOrder(b, D.products(), s), geo = Number.isFinite(b.lat) && Number.isFinite(b.lng) && b.type === 'delivery';
    hit('o' + ip, 600e3);
    const x = D.db.prepare('INSERT INTO orders(token,ikey,tg,lang,name,phone,type,address,lat,lng,comment,pay,items,subtotal,fee,total,created) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .run(crypto.randomUUID(), ikey, tu?.id ?? null, ['uz', 'ru', 'en'].includes(b.lang) ? b.lang : 'uz', name, phone, b.type, address, geo ? b.lat : null, geo ? b.lng : null, str(b.comment, 300), b.pay === 'card' ? 'card' : 'cash', JSON.stringify(r.items), r.subtotal, r.fee, r.total, Date.now());
    if (tu) D.saveUser(tu.id, { name, phone });
    const o = D.order(Number(x.lastInsertRowid));
    notifyNew(o);
    return pubOrder(o);
  },
};
const admin = {
  'GET /api/admin/data': () => ({ settings: D.settings(), categories: D.categories, products: D.products(), next: NEXT, isOpen: isOpen(D.settings()),
    orders: D.db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 100').all().map(o => ({ ...o, items: JSON.parse(o.items) })),
    feedback: D.db.prepare('SELECT * FROM feedback ORDER BY id DESC LIMIT 50').all() }),
  'POST /api/admin/status': b => { if (!setStatus(Number(b.id), b.status)) throw new UserError('bad_status'); return {}; },
  'POST /api/admin/settings': b => {
    const s = D.settings(), hm = x => { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(x)) throw new UserError('bad_time'); return x; };
    const num = (x, a, z) => { if (!Number.isFinite(x) || x < a || x > z) throw new UserError('bad_number'); return x; };
    D.saveSettings({ ...s, brand: str(b.brand, 60) || s.brand, phone: normPhone(b.phone) || s.phone, address: names(b.address), about: names(b.about), lat: num(b.lat, -90, 90), lng: num(b.lng, -180, 180), radiusKm: num(b.radiusKm, 0, 500),
      open: hm(b.open), close: hm(b.close), paused: !!b.paused, fee: int(b.fee), freeFrom: int(b.freeFrom), minOrder: int(b.minOrder), etaDelivery: str(b.etaDelivery, 12), etaPickup: str(b.etaPickup, 12) });
    return {};
  },
  'POST /api/admin/product': b => {
    const x = b.product || {}, id = x.id ? str(x.id, 40) : 'p' + crypto.randomBytes(5).toString('hex');
    if (!D.categories.some(c => c.id === x.cat) || !x.name?.uz || !Array.isArray(x.variants) || !x.variants.length) throw new UserError('bad_product');
    const opt = o => ({ id: str(o.id, 20) || crypto.randomBytes(3).toString('hex'), name: names(o.name), price: int(o.price) });
    const data = { id, cat: x.cat, emoji: str(x.emoji, 8), name: names(x.name), desc: names(x.desc), tags: str(x.tags, 200), variants: x.variants.map(opt), addons: (x.addons || []).map(opt) };
    D.db.prepare('INSERT INTO products(id,sort,available,data) VALUES(?,(SELECT COALESCE(MAX(sort),0)+1 FROM products),?,?) ON CONFLICT(id) DO UPDATE SET available=excluded.available,data=excluded.data').run(id, x.available ? 1 : 0, JSON.stringify(data));
    return { id };
  },
  'POST /api/admin/photo': b => {
    const buf = Buffer.from(String(b.data || ''), 'base64'), h = buf.subarray(0, 12).toString('latin1');
    const ext = h.startsWith('\xff\xd8\xff') ? 'jpg' : h.startsWith('\x89PNG') ? 'png' : h.startsWith('RIFF') && h.endsWith('WEBP') ? 'webp' : null;
    if (!ext) throw new UserError('bad_image');
    const f = crypto.randomUUID() + '.' + ext;
    fs.writeFileSync(`${D.uploads}/${f}`, buf);
    D.db.prepare('UPDATE products SET photo=? WHERE id=?').run('/uploads/' + f, str(b.id, 40));
    return {};
  },
};
const files = { '/': 'index.html', '/app.js': 'app.js', '/art.js': 'art.js', '/style.css': 'style.css', '/admin': 'admin.html' };
const mime = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export const server = http.createServer(async (q, r) => {
  const path = q.url.split('?')[0], key = `${q.method} ${path}`, ip = ipOf(q);
  r.setHeader('x-content-type-options', 'nosniff'); r.setHeader('referrer-policy', 'no-referrer');
  const json = (c, o) => { r.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); };
  try {
    if (path === '/health') return json(200, { ok: true });
    if (admin[key]) {
      if (over('a' + ip, 8)) return json(429, { error: 'too_many' });
      if (PASS.length < 10 || !crypto.timingSafeEqual(sha(PASS), sha(String(q.headers['x-admin'] || '')))) { hit('a' + ip, 900e3); return json(401, { error: 'auth' }); }
      return json(200, await admin[key](q.method === 'POST' ? await read(q, 6e6) : {}));
    }
    if (api[key]) {
      const b = q.method === 'POST' ? await read(q, 1e5) : {};
      return json(200, await api[key](b, checkInitData(q.headers['x-tg'], process.env.BOT_TOKEN), ip));
    }
    const up = /^\/uploads\/([\w-]+\.(jpg|png|webp))$/.exec(path), f = up ? `${D.uploads}/${up[1]}` : files[path] && pub + files[path];
    if (q.method !== 'GET' || !f || !fs.existsSync(f)) return json(404, { error: 'not_found' });
    if (path === '/admin') r.setHeader('x-frame-options', 'DENY');
    r.writeHead(200, { 'content-type': mime[f.split('.').pop()], 'cache-control': up ? 'public, max-age=31536000, immutable' : 'no-cache' });
    fs.createReadStream(f).pipe(r);
  } catch (e) {
    if (r.headersSent) return;
    if (e instanceof UserError) return json(400, { error: e.code });
    console.error(e); json(500, { error: 'server' });
  }
});
if (process.argv[1] === new URL(import.meta.url).pathname) {
  server.listen(process.env.PORT || 3000, () => console.log('Sayt: http://localhost:' + (process.env.PORT || 3000)));
  if (PASS.length < 10) console.log("ADMIN_PASSWORD kamida 10 belgi bo'lmaguncha /admin yopiq");
  poll();
}
