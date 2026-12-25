import * as D from './db.js';
const TOKEN = process.env.BOT_TOKEN, URL_ = process.env.PUBLIC_URL || '', ADMIN = String(process.env.ADMIN_CHAT_ID || '');
export const NEXT = { new: ['accepted', 'cancelled'], accepted: ['cooking', 'cancelled'], cooking: ['ready', 'cancelled'], ready: ['done', 'cancelled'], done: [], cancelled: [] };
const T = {
  uz: { hi: b => `Assalomu alaykum! ${b} menyusi pastdagi tugmada.`, menu: '🍔 Menyuni ochish', fb: '✍️ Fikr qoldirish', call: '📍 Aloqa', ask: 'Fikringizni bitta xabarda yozing.', thx: 'Rahmat! Fikringiz yetib bordi.', phone: 'Raqamingiz saqlandi.', rate: "Buyurtma yoqdimi? Baho bering:", help: "Buyurtma berish uchun menyuni oching.",
    st: { new: 'qabul qilish kutilmoqda', accepted: 'qabul qilindi ✅', cooking: 'tayyorlanmoqda 👨‍🍳', ready: { delivery: "yo'lga chiqdi 🛵", pickup: 'tayyor, olib ketishingiz mumkin 🛍' }, done: 'yakunlandi 🎉', cancelled: 'bekor qilindi ❌' }, ord: 'Buyurtma' },
  ru: { hi: b => `Здравствуйте! Меню ${b} по кнопке ниже.`, menu: '🍔 Открыть меню', fb: '✍️ Оставить отзыв', call: '📍 Контакты', ask: 'Напишите отзыв одним сообщением.', thx: 'Спасибо! Отзыв получен.', phone: 'Номер сохранён.', rate: 'Понравился заказ? Оцените:', help: 'Чтобы сделать заказ, откройте меню.',
    st: { new: 'ожидает подтверждения', accepted: 'принят ✅', cooking: 'готовится 👨‍🍳', ready: { delivery: 'в пути 🛵', pickup: 'готов, можно забирать 🛍' }, done: 'завершён 🎉', cancelled: 'отменён ❌' }, ord: 'Заказ' },
  en: { hi: b => `Hello! Open the ${b} menu below.`, menu: '🍔 Open menu', fb: '✍️ Leave feedback', call: '📍 Contacts', ask: 'Write your feedback in one message.', thx: 'Thank you! We got your feedback.', phone: 'Your number is saved.', rate: 'How was your order?', help: 'Open the menu to order.',
    st: { new: 'waiting for confirmation', accepted: 'accepted ✅', cooking: 'being prepared 👨‍🍳', ready: { delivery: 'on its way 🛵', pickup: 'ready for pickup 🛍' }, done: 'completed 🎉', cancelled: 'cancelled ❌' }, ord: 'Order' },
};
const L = l => T[l] ? l : 'uz';
export const money = x => String(x).replace(/\B(?=(\d{3})+$)/g, ' ');
const stText = (o, l) => { const s = T[l].st[o.status]; return typeof s === 'string' ? s : s[o.type]; };

export async function tg(method, body, ms = 15000) {
  if (!TOKEN) return null;
  try {
    const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
    const j = await r.json();
    if (!j.ok) console.error('Telegram', method, j.error_code, j.description);
    return j;
  } catch (e) { console.error('Telegram', method, e.name); return null; }
}
const send = (chat_id, text, kb) => tg('sendMessage', { chat_id, text, ...(kb && { reply_markup: { inline_keyboard: kb } }) });
function welcome(id, l) {
  const t = T[l], kb = [[{ text: t.fb, callback_data: 'fb' }, { text: t.call, callback_data: 'call' }], [{ text: "O'zbekcha", callback_data: 'lang:uz' }, { text: 'Русский', callback_data: 'lang:ru' }, { text: 'English', callback_data: 'lang:en' }]];
  if (URL_.startsWith('https://')) {
    kb.unshift([{ text: t.menu, web_app: { url: `${URL_}/?lang=${l}` } }]);
    tg('setChatMenuButton', { chat_id: id, menu_button: { type: 'web_app', text: t.menu.slice(3), web_app: { url: `${URL_}/?lang=${l}` } } });
  }
  return send(id, t.hi(D.settings().brand), kb);
}
function adminText(o) {
  const nm = x => x.uz || '';
  return [`${T.uz.ord} №${o.id}: ${stText(o, 'uz')}`, '', ...o.items.map(i => `${i.q} × ${nm(i.name)}${nm(i.variant) ? ' ' + nm(i.variant) : ''}${i.addons.length ? ' + ' + i.addons.map(nm).join(', ') : ''} = ${money(i.sum)}`), '',
    `Yetkazish: ${money(o.fee)}`, `Jami: ${money(o.total)} so'm (${o.pay === 'cash' ? 'naqd' : 'karta, joyida'})`, `${o.name}, ${o.phone}`, o.type === 'pickup' ? 'Olib ketish' : `Manzil: ${o.address}`,
    o.lat != null ? `https://maps.google.com/?q=${o.lat},${o.lng}` : '', o.comment ? `Izoh: ${o.comment}` : ''].filter((x, i) => x || i < 9).join('\n');
}
const BTN = { accepted: '✅ Qabul', cooking: '👨‍🍳 Tayyorlanmoqda', ready: "🛵 Tayyor / yo'lda", done: '🎉 Yakunlandi', cancelled: '❌ Bekor' };
const adminKb = o => [NEXT[o.status].map(s => ({ text: BTN[s], callback_data: `st:${o.id}:${s}` }))];
export const notifyNew = o => ADMIN && send(ADMIN, adminText(o), adminKb(o));
export function setStatus(id, status) {
  const o = D.order(id);
  if (!o || !NEXT[o.status].includes(status)) return null;
  D.db.prepare('UPDATE orders SET status=? WHERE id=?').run(status, id);
  o.status = status;
  if (o.tg) {
    const l = L(o.lang);
    send(o.tg, `${T[l].ord} №${o.id}: ${stText(o, l)}`).then(() => status === 'done' && send(o.tg, T[l].rate, [[1, 2, 3, 4, 5].map(x => ({ text: x + '⭐', callback_data: `rate:${id}:${x}` }))]));
  }
  return o;
}
export async function onUpdate(u) {
  if (u.callback_query) {
    const q = u.callback_query, [cmd, a, b] = (q.data || '').split(':'), id = q.from.id, l = L(D.user(id)?.lang);
    let note;
    if (cmd === 'st') {
      if (!ADMIN || String(q.message?.chat.id) !== ADMIN) return;
      const o = setStatus(Number(a), b), cur = o || D.order(Number(a));
      note = o ? 'OK' : 'Holat allaqachon o\'zgargan';
      if (cur) await tg('editMessageText', { chat_id: ADMIN, message_id: q.message.message_id, text: adminText(cur), reply_markup: { inline_keyboard: adminKb(cur) } });
    } else if (cmd === 'rate' && b >= 1 && b <= 5) {
      const r = D.db.prepare("UPDATE orders SET rating=? WHERE id=? AND tg=? AND status='done' AND rating IS NULL").run(Number(b), Number(a), id);
      if (r.changes) { note = T[l].thx; if (ADMIN) send(ADMIN, `Buyurtma №${Number(a)} bahosi: ${b}/5`); }
    } else if (cmd === 'lang' && T[a]) { D.saveUser(id, { lang: a }); await welcome(id, a); }
    else if (cmd === 'fb') { D.saveUser(id, { state: 'fb' }); await send(id, T[l].ask); }
    else if (cmd === 'call') { const s = D.settings(); await send(id, `${s.brand}\n${s.address[l]}\n${s.phone}\n${s.open}-${s.close}`); }
    return tg('answerCallbackQuery', { callback_query_id: q.id, text: note });
  }
  const m = u.message;
  if (!m) return;
  if (m.text?.split('@')[0] === '/id') return send(m.chat.id, `ID: ${m.chat.id}`);
  if (m.chat.type !== 'private') return;
  const id = m.from.id, us = D.user(id), l = L(us?.lang || m.from.language_code);
  if (m.contact) { // faqat o'z raqami
    if (m.contact.user_id === id) { D.saveUser(id, { phone: '+' + m.contact.phone_number.replace(/\D/g, '') }); return send(id, T[l].phone); }
    return;
  }
  if (m.text?.startsWith('/start')) { D.saveUser(id, { name: m.from.first_name, lang: l, state: null }); return welcome(id, l); }
  if (us?.state === 'fb' && m.text) {
    D.db.prepare('INSERT INTO feedback(tg,text,created) VALUES(?,?,?)').run(id, m.text.slice(0, 2000), Date.now());
    D.saveUser(id, { state: null });
    if (ADMIN) send(ADMIN, `Fikr (${m.from.first_name}):\n${m.text.slice(0, 2000)}`);
    return send(id, T[l].thx);
  }
  return welcome(id, l);
}
export async function poll() {
  if (!TOKEN) return console.log("BOT_TOKEN yo'q: faqat sayt ishlayapti");
  await tg('deleteWebhook', {});
  let offset = 0;
  for (;;) {
    const r = await tg('getUpdates', { offset, timeout: 25, allowed_updates: ['message', 'callback_query'] }, 35000);
    if (!r?.ok) { await new Promise(f => setTimeout(f, 3000)); continue; }
    for (const u of r.result) { offset = u.update_id + 1; try { await onUpdate(u); } catch (e) { console.error(e); } }
  }
}
