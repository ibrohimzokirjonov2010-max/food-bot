import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
Object.assign(process.env, { DATA_DIR: fs.mkdtempSync('/tmp/fb-'), BOT_TOKEN: '1:t', PUBLIC_URL: 'https://x.uz', ADMIN_CHAT_ID: '-100' });
const sent = [];
globalThis.fetch = async (u, o) => { sent.push({ m: u.split('/').pop(), ...JSON.parse(o.body) }); return { json: async () => ({ ok: true }) }; };
const B = await import('./bot.js'), D = await import('./db.js');
const msg = x => B.onUpdate({ message: { chat: { id: 7, type: 'private' }, from: { id: 7, first_name: 'Ali', language_code: 'uz' }, ...x } });
const cb = (data, chat = 7, from = 7) => B.onUpdate({ callback_query: { id: '1', data, from: { id: from }, message: { message_id: 1, chat: { id: chat } } } });
test("start, til, fikr, kontakt", async () => {
  await msg({ text: '/start' });
  assert(sent.some(s => s.reply_markup?.inline_keyboard[0][0].web_app?.url === 'https://x.uz/?lang=uz'));
  await cb('lang:ru'); assert.equal(D.user(7).lang, 'ru'); assert(sent.some(s => /Здравствуйте/.test(s.text)));
  await cb('fb'); await msg({ text: 'Zo\'r' }); assert(sent.some(s => s.chat_id === '-100' && /Zo'r/.test(s.text)));
  await msg({ contact: { user_id: 8, phone_number: '998900000000' } }); assert.equal(D.user(7).phone, null);
  await msg({ contact: { user_id: 7, phone_number: '998901234567' } }); assert.equal(D.user(7).phone, '+998901234567');
});
test('holatlar va baho', async () => {
  D.db.prepare("INSERT INTO orders(token,ikey,tg,lang,name,phone,type,address,pay,items,subtotal,fee,total,created) VALUES('a','b',7,'uz','Ali','+998901234567','delivery','Chilonzor','cash',?,1,1,2,1)").run(JSON.stringify([{ q: 1, name: { uz: 'Choy' }, variant: { uz: '' }, addons: [], sum: 5000 }]));
  await B.notifyNew(D.order(1)); assert.match(sent.at(-1).text, /Choy/);
  await cb('st:1:accepted'); assert.equal(D.order(1).status, 'new'); // begona chatdan o'tmaydi
  for (const s of ['accepted', 'cooking', 'ready', 'done']) await cb('st:1:' + s, -100);
  assert.equal(D.order(1).status, 'done'); assert(sent.some(s => s.chat_id === 7 && /yo'lga chiqdi/.test(s.text)));
  await cb('rate:1:5', 9, 9); assert.equal(D.order(1).rating, null);
  await cb('rate:1:5'); assert.equal(D.order(1).rating, 5);
});
