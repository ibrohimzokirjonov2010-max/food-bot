import crypto from 'node:crypto';

export function isOpen(s, now = new Date()) {
  if (s.paused) return false;
  const t = new Date(now.getTime() + 5 * 3600e3); // Toshkent UTC+5
  const m = t.getUTCHours() * 60 + t.getUTCMinutes();
  const mins = x => { const [h, i] = x.split(':').map(Number); return h * 60 + i; };
  const a = mins(s.open), b = mins(s.close);
  return a === b ? true : a < b ? m >= a && m < b : m >= a || m < b;
}
export function distanceKm(a, b, c, d) {
  const r = x => x * Math.PI / 180, q = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(q));
}
export function normPhone(x) {
  let d = String(x ?? '').replace(/\D/g, '');
  if (d.length === 9) d = '998' + d;
  return /^998\d{9}$/.test(d) ? '+' + d : null;
}
// Telegram initData imzosini tekshiradi
export function checkInitData(raw, token, maxAge = 86400) {
  if (!raw || !token) return null;
  const q = new URLSearchParams(raw), hash = q.get('hash') || '';
  q.delete('hash');
  const str = [...q].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const key = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  const want = crypto.createHmac('sha256', key).update(str).digest();
  const got = Buffer.from(hash, 'hex');
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  if (Date.now() / 1000 - Number(q.get('auth_date')) > maxAge) return null;
  try { return JSON.parse(q.get('user')); } catch { return null; }
}
export class UserError extends Error { constructor(code) { super(code); this.code = code; } }
// Narx faqat serverda hisoblanadi: mijoz yuborgan narxga ishonilmaydi
export function priceOrder(body, products, s) {
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 40) throw new UserError('empty_cart');
  const items = body.items.map(i => {
    const p = products.find(x => x.id === i?.id), va = p?.variants.find(x => x.id === i.v);
    if (!va) throw new UserError('bad_item');
    if (!p.available) throw new UserError('unavailable');
    if (!Number.isInteger(i.q) || i.q < 1 || i.q > 50) throw new UserError('bad_item');
    const ids = [...new Set(Array.isArray(i.a) ? i.a : [])], ad = ids.map(a => p.addons.find(x => x.id === a));
    if (ad.includes(undefined)) throw new UserError('bad_item');
    const unit = va.price + ad.reduce((t, a) => t + a.price, 0);
    return { id: p.id, v: va.id, a: ids, q: i.q, name: p.name, variant: va.name, addons: ad.map(a => a.name), unit, sum: unit * i.q };
  });
  const subtotal = items.reduce((t, i) => t + i.sum, 0);
  let fee = 0;
  if (body.type === 'delivery') {
    if (subtotal < s.minOrder) throw new UserError('min_order');
    if (Number.isFinite(body.lat) && Number.isFinite(body.lng) && distanceKm(s.lat, s.lng, body.lat, body.lng) > s.radiusKm) throw new UserError('too_far');
    fee = s.freeFrom && subtotal >= s.freeFrom ? 0 : s.fee;
  } else if (body.type !== 'pickup') throw new UserError('bad_type');
  return { items, subtotal, fee, total: subtotal + fee };
}
