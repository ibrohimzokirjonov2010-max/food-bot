(() => {
const tg = window.Telegram?.WebApp, inTg = !!tg?.initData, DEMO = window.__DEMO__;
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('fb_' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('fb_' + k, JSON.stringify(v)); } catch {} } };
const X = {
 uz: { h1: x => `Issiq taom ${x} daqiqada eshigingizda`, h2: x => `${x} so'mdan yetkazish bepul`, demo: "Namuna sayt: buyurtma haqiqatda yuborilmaydi.", search: 'Taom qidirish', open: 'Ochiq', closed: 'Hozir yopiq', orders: 'Buyurtmalarim', cart: 'Savat', empty: "Savat bo'sh. Menyudan taom tanlang.", add: "Qo'shish", from: 'dan', out: 'Hozir tugagan', size: 'Hajmi', extra: "Qo'shimcha", checkout: 'Rasmiylashtirish', delivery: 'Yetkazish', pickup: 'Olib ketish', name: 'Ismingiz', phone: 'Telefon raqamingiz', tgphone: 'Raqamni Telegramdan olish', address: "Manzil: ko'cha, uy, qavat, mo'ljal", geo: '📍 Joylashuvimni yuborish', geook: 'Joylashuv qo\'shildi ✓', geono: 'Joylashuv olinmadi, manzilni yozing', comment: 'Izoh (ixtiyoriy)', pay: "To'lov", cash: 'Naqd', card: 'Karta, joyida', food: 'Taomlar', fee: 'Yetkazish', free: 'Bepul', total: 'Jami', send: 'Buyurtma berish', min: x => `Yetkazish uchun yana ${x} so'mlik taom qo'shing`, tofree: x => `Yana ${x} so'mlik buyurtma: yetkazish bepul`, minutes: 'daqiqa', done: n => `Buyurtma №${n} yuborildi`, soon: "Tez orada tasdiqlaymiz. Holatini shu yerda ko'rasiz.", noorders: "Hali buyurtma yo'q.", again: 'Yana buyurtma qilish', none: 'Hech narsa topilmadi', about: 'Aloqa', opens: x => `${x} da ochiladi`, paused: 'Buyurtma vaqtincha qabul qilinmayapti', close: 'Yopish', net: "Internet bilan muammo. Qayta urinib ko'ring.", retry: 'Qayta urinish', gone: "Ba'zi taomlar tugagan, savatdan olindi", som: "so'm",
  st: { new: 'Tasdiq kutilmoqda', accepted: 'Qabul qilindi', cooking: 'Tayyorlanmoqda', ready: ["Yo'lda", 'Tayyor'], done: 'Yakunlandi', cancelled: 'Bekor qilindi' },
  e: { name: 'Ismingizni yozing', phone: "Raqamni to'liq yozing: 90 123 45 67", address: 'Manzilni yozing', too_far: 'Bu manzilga yetkazmaymiz. Olib ketishni tanlang.', closed: 'Hozir yopiqmiz', unavailable: 'Taomlardan biri tugab qoldi. Savatni tekshiring.', min_order: "Yetkazish uchun eng kam summaga yetmadi", too_many: "Ko'p urinish bo'ldi. 10 daqiqadan keyin qayta urining." } },
 ru: { h1: x => `Горячая еда у вашей двери за ${x} минут`, h2: x => `Бесплатная доставка от ${x} сум`, demo: 'Демо-сайт: заказы на самом деле не отправляются.', search: 'Поиск блюд', open: 'Открыто', closed: 'Сейчас закрыто', orders: 'Мои заказы', cart: 'Корзина', empty: 'Корзина пуста. Выберите блюда в меню.', add: 'В корзину', from: 'от', out: 'Сейчас нет', size: 'Размер', extra: 'Добавить', checkout: 'Оформить', delivery: 'Доставка', pickup: 'Самовывоз', name: 'Ваше имя', phone: 'Номер телефона', tgphone: 'Взять номер из Telegram', address: 'Адрес: улица, дом, этаж, ориентир', geo: '📍 Отправить геолокацию', geook: 'Геолокация добавлена ✓', geono: 'Не удалось определить, напишите адрес', comment: 'Комментарий (необязательно)', pay: 'Оплата', cash: 'Наличные', card: 'Картой при получении', food: 'Блюда', fee: 'Доставка', free: 'Бесплатно', total: 'Итого', send: 'Заказать', min: x => `Для доставки добавьте ещё на ${x} сум`, tofree: x => `Ещё ${x} сум до бесплатной доставки`, minutes: 'мин', done: n => `Заказ №${n} отправлен`, soon: 'Скоро подтвердим. Статус будет здесь.', noorders: 'Заказов пока нет.', again: 'Повторить заказ', none: 'Ничего не найдено', about: 'Контакты', opens: x => `Откроемся в ${x}`, paused: 'Приём заказов временно остановлен', close: 'Закрыть', net: 'Проблема с интернетом. Попробуйте ещё раз.', retry: 'Повторить', gone: 'Некоторых блюд уже нет, мы убрали их из корзины', som: 'сум',
  st: { new: 'Ожидает подтверждения', accepted: 'Принят', cooking: 'Готовится', ready: ['В пути', 'Готов'], done: 'Завершён', cancelled: 'Отменён' },
  e: { name: 'Укажите имя', phone: 'Введите номер полностью: 90 123 45 67', address: 'Укажите адрес', too_far: 'Сюда не доставляем. Выберите самовывоз.', closed: 'Сейчас мы закрыты', unavailable: 'Одно из блюд закончилось. Проверьте корзину.', min_order: 'Сумма меньше минимальной для доставки', too_many: 'Слишком много попыток. Попробуйте через 10 минут.' } },
 en: { h1: x => `Hot food at your door in ${x} minutes`, h2: x => `Free delivery from ${x} UZS`, demo: 'Demo site: orders are not really sent.', search: 'Search dishes', open: 'Open', closed: 'Closed now', orders: 'My orders', cart: 'Cart', empty: 'Your cart is empty. Pick something from the menu.', add: 'Add to cart', from: 'from', out: 'Sold out', size: 'Size', extra: 'Extras', checkout: 'Checkout', delivery: 'Delivery', pickup: 'Pickup', name: 'Your name', phone: 'Phone number', tgphone: 'Use my Telegram number', address: 'Address: street, building, floor, landmark', geo: '📍 Share my location', geook: 'Location added ✓', geono: 'Could not get location, type the address', comment: 'Comment (optional)', pay: 'Payment', cash: 'Cash', card: 'Card on delivery', food: 'Food', fee: 'Delivery', free: 'Free', total: 'Total', send: 'Place order', min: x => `Add ${x} UZS more for delivery`, tofree: x => `${x} UZS more for free delivery`, minutes: 'min', done: n => `Order №${n} sent`, soon: 'We will confirm shortly. Track it here.', noorders: 'No orders yet.', again: 'Order again', none: 'Nothing found', about: 'Contacts', opens: x => `Opens at ${x}`, paused: 'Orders are paused for now', close: 'Close', net: 'Connection problem. Please try again.', retry: 'Try again', gone: 'Some dishes sold out and were removed from your cart', som: 'UZS',
  st: { new: 'Waiting for confirmation', accepted: 'Accepted', cooking: 'Preparing', ready: ['On its way', 'Ready'], done: 'Completed', cancelled: 'Cancelled' },
  e: { name: 'Enter your name', phone: 'Enter the full number: 90 123 45 67', address: 'Enter the address', too_far: 'We do not deliver there. Choose pickup.', closed: 'We are closed now', unavailable: 'A dish sold out. Check your cart.', min_order: 'Below the delivery minimum', too_many: 'Too many attempts. Try again in 10 minutes.' } } };
const qs = new URLSearchParams(location.search).get('lang');
let lang = [qs, store.get('lang'), tg?.initDataUnsafe?.user?.language_code, 'uz'].find(l => X[l]);
let M, q = '', cart = store.get('cart', []), me = {}, tokens = store.get('tokens', []), busy = false;
let f = { type: 'delivery', pay: 'cash', name: '', phone: '', address: '', comment: '', ...store.get('form', {}), lat: undefined, lng: undefined }, okey = null, timer;
const t = k => X[lang][k], N = x => x?.[lang] || x?.uz || '', esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const num = x => String(x).replace(/\B(?=(\d{3})+$)/g, ' '), money = x => `${num(x)} ${t('som')}`;
const lat = s => { const m = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'s',ч:'ch',ш:'sh',щ:'sh',ы:'i',э:'e',ю:'yu',я:'ya',ь:'',ъ:'',қ:'q',ғ:'g',ў:'o',ҳ:'h' }; return s.toLowerCase().replace(/[а-яёқғўҳ]/g, c => m[c] ?? c).replace(/['ʻʼ’`-]/g, ''); };
async function api(path, body) {
  if (DEMO) return DEMO.api(path, body);
  let r; try { r = await fetch(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'x-tg': tg?.initData || '' }, body: body && JSON.stringify(body) }); } catch { throw Error('net'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'net'); return j;
}
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2500); };
const P = id => M.products.find(p => p.id === id);
const unit = i => { const p = P(i.id); return p.variants.find(v => v.id === i.v).price + i.a.reduce((s, a) => s + p.addons.find(x => x.id === a).price, 0); };
const count = () => cart.reduce((s, i) => s + i.q, 0), subtotal = () => cart.reduce((s, i) => s + unit(i) * i.q, 0);
const valid = i => { const p = P(i.id); return p?.available && p.variants.some(v => v.id === i.v) && i.a.every(a => p.addons.some(x => x.id === a)); };
const save = () => store.set('cart', cart);
function put(i, d) { const k = JSON.stringify([i.id, i.v, i.a]), c = cart.find(x => JSON.stringify([x.id, x.v, x.a]) === k); if (c) { c.q = Math.min(50, c.q + d); if (c.q < 1) cart.splice(cart.indexOf(c), 1); } else if (d > 0) cart.push({ ...i, q: d }); okey = null; save(); }
const pic = p => `<div class="pic">${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : window.ART?.[p.id] || `<span aria-hidden="true">${esc(p.emoji)}</span>`}</div>`;
function card(p) {
  const min = Math.min(...p.variants.map(v => v.price)), n = cart.filter(i => i.id === p.id).reduce((s, i) => s + i.q, 0), many = p.variants.length > 1;
  const pr = many ? (lang === 'uz' ? `${num(min)} ${t('from')}` : `${t('from')} ${num(min)}`) : num(min);
  return `<button class="card ${p.available ? '' : 'off'}" data-act="prod" data-id="${esc(p.id)}">${pic(p)}<div class="info"><h3>${esc(N(p.name))}</h3>${many ? `<div class="opts">${p.variants.map(v => esc(N(v.name).split(',')[0])).join(' · ')}</div>` : ''}${p.available ? '' : `<div class="tag">${t('out')}</div>`}<div class="buy"><span class="price">${pr}</span>${p.available ? `<span class="plus ${n ? 'n' : ''}">${n || '+'}</span>` : ''}</div></div></button>`;
}
const stateText = () => { const s = M.settings; return M.isOpen ? `<b>${t('open')}</b> ${s.open}-${s.close}` : `<b>${t('closed')}</b> ${s.paused ? t('paused') : t('opens')(s.open)}`; };
function lines() { return cart.map((i, n) => { const p = P(i.id), sub = [N(p.variants.find(v => v.id === i.v).name), ...i.a.map(a => N(p.addons.find(x => x.id === a).name))].filter(Boolean).join(', '); return `<div class="row line"><div><b>${esc(N(p.name))}</b><br><small>${esc(sub)}${sub ? ' · ' : ''}${num(unit(i) * i.q)}</small></div><div class="qty"><button data-act="dec" data-n="${n}" aria-label="-">−</button><span>${i.q}</span><button data-act="inc" data-n="${n}" aria-label="+">+</button></div></div>`; }).join(''); }
const cartBox = () => cart.length ? `${lines()}<div class="row" style="padding:14px 0"><b>${t('food')}</b><b class="sum">${money(subtotal())}</b></div><button class="main" data-act="checkout">${t('checkout')}</button>` : `<p class="mut">${t('empty')}</p>`;
function sections() {
  const s = lat(q.trim()), hit = p => !s || lat([...Object.values(p.name), ...Object.values(p.desc), p.tags].join(' ')).includes(s);
  const h = M.categories.map(c => { const l = M.products.filter(p => p.cat === c.id && hit(p)).sort((a, b) => b.available - a.available); return l.length ? `<section id="c-${c.id}"><h2>${esc(N(c.name))}</h2><div class="grid">${l.map(card).join('')}</div></section>` : ''; }).join('');
  return h || `<section><p class="mut">${t('none')}</p></section>`;
}
function render() {
  document.documentElement.lang = lang; document.title = M.settings.brand;
  app.innerHTML = `${DEMO ? `<p class="demo">${t('demo')}</p>` : ''}<header><div class="wrap top"><div class="brand"><h1>${esc(M.settings.brand)}</h1><div class="state ${M.isOpen ? '' : 'off'}">${stateText()}</div></div>
  <div class="search"><input id="q" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${esc(q)}"></div>
  <button class="ib" data-act="orders" aria-label="${t('orders')}">🧾</button><button class="ib" data-act="about" aria-label="${t('about')}">📍</button>
  <select class="ib" id="lang" aria-label="Til / Язык / Language">${[['uz', "O'z"], ['ru', 'Ру'], ['en', 'En']].map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v}</option>`).join('')}</select></div></header>
  <div class="wrap"><div class="hero" id="hero" ${q ? 'hidden' : ''}><div><h2>${t('h1')(`<span style="white-space:nowrap">${esc(M.settings.etaDelivery)}</span>`)}</h2>${M.settings.freeFrom ? `<p>${t('h2')(num(M.settings.freeFrom))}</p>` : ''}</div>${window.ART?.hero || ''}</div></div>
  <nav><div class="wrap">${M.categories.map((c, i) => `<button data-act="cat" data-id="${c.id}" aria-current="${!i}">${esc(N(c.name))}</button>`).join('')}</div></nav>
  <div class="wrap cols"><main id="menu"></main><aside class="side" id="side"></aside></div><div id="bar"></div>`;
  update();
}
function update() {
  $('#menu').innerHTML = sections(); $('#side').innerHTML = `<h2 style="font-size:20px;margin-bottom:8px">${t('cart')}</h2>${cartBox()}`;
  $('#bar').innerHTML = cart.length ? `<div class="bar"><button class="main sp" data-act="cart"><span>${t('cart')} · ${count()}</span><span class="sum">${money(subtotal())}</span></button></div>` : '';
}
let view;
function sheet(html, name, title = '') { view = name; clearInterval(timer); dlg.innerHTML = `<div class="sheet"><div class="hd"><h2>${title}</h2><button class="x" data-act="close" aria-label="${t('close')}">✕</button></div>${html}</div>`; if (!dlg.open) dlg.showModal(); inTg && tg.BackButton?.show(); }
const close = () => dlg.close();
let sel;
function product() {
  const p = P(sel.id), one = unit(sel);
  const ch = (l, key, on) => `<div class="choice">${l.map(o => `<button data-act="${key}" data-id="${esc(o.id)}" aria-pressed="${on(o)}">${esc(N(o.name))} · ${key === 'addon' ? '+' : ''}${num(o.price)}</button>`).join('')}</div>`;
  sheet(`${pic(p)}${N(p.desc) ? `<p class="mut">${esc(N(p.desc))}</p>` : ''}${p.variants.length > 1 ? `<h3>${t('size')}</h3>${ch(p.variants, 'variant', o => o.id === sel.v)}` : ''}${p.addons.length ? `<h3>${t('extra')}</h3>${ch(p.addons, 'addon', o => sel.a.includes(o.id))}` : ''}
  ${p.available ? `<div class="row"><div class="qty"><button data-act="q-" aria-label="-">−</button><span>${sel.q}</span><button data-act="q+" aria-label="+">+</button></div><button class="main sp" data-act="add"><span>${t('add')}</span><span class="sum">${num(one * sel.q)}</span></button></div>` : `<p class="tag">${t('out')}</p>`}`, 'prod', esc(N(p.name)));
}
function totals() {
  const s = M.settings, sub = subtotal(), del = f.type === 'delivery', fee = !del || (s.freeFrom && sub >= s.freeFrom) ? 0 : s.fee, low = del && sub < s.minOrder;
  return `<div class="row"><span>${t('food')}</span><span class="sum">${money(sub)}</span></div>${del ? `<div class="row"><span>${t('fee')}</span><span class="sum">${fee ? money(fee) : t('free')}</span></div>` : ''}<div class="row"><b>${t('total')}</b><b class="sum">${money(sub + fee)}</b></div>
  ${low ? `<p class="note">${t('min')(num(s.minOrder - sub))}</p>` : del && fee && s.freeFrom ? `<p class="note">${t('tofree')(num(s.freeFrom - sub))}</p>` : ''}<p class="err" id="err" role="alert"></p><button class="main" data-act="send" ${low || !M.isOpen || busy ? 'disabled' : ''}>${M.isOpen ? t('send') : t('closed')}</button>`;
}
function checkout() {
  const s = M.settings, b = (k, v, l) => `<button data-act="set" data-k="${k}" data-v="${v}" aria-pressed="${f[k] === v}">${l}</button>`, inp = (k, a = '') => `<label>${t(k)}<input data-f="${k}" value="${esc(f[k])}" ${a}></label>`;
  sheet(`<div class="choice">${b('type', 'delivery', `${t('delivery')} · ${esc(s.etaDelivery)} ${t('minutes')}`)}${b('type', 'pickup', `${t('pickup')} · ${esc(s.etaPickup)} ${t('minutes')}`)}</div>
  ${f.type === 'delivery' ? `${inp('address', 'autocomplete="street-address"')}<button class="link" data-act="geo">${f.lat != null ? t('geook') : t('geo')}</button>` : `<p class="note">${esc(N(s.address))}</p>`}
  ${inp('name', 'autocomplete="name"')}${inp('phone', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="90 123 45 67"')}${inTg && tg.requestContact && !f.phone ? `<button class="link" data-act="contact">${t('tgphone')}</button>` : ''}
  <h3>${t('pay')}</h3><div class="choice">${b('pay', 'cash', t('cash'))}${b('pay', 'card', t('card'))}</div>${inp('comment')}<div class="sheet" style="padding:0;gap:8px">${totals()}</div>`, 'checkout', t('checkout'));
}
const showErr = c => { const e = $('#err'); if (e) { e.textContent = X[lang].e[c] || t('net'); e.scrollIntoView({ block: 'nearest' }); } };
async function send() {
  if (busy) return;
  if (f.type === 'delivery' && f.address.trim().length < 5) return showErr('address');
  if (!f.name.trim()) return showErr('name');
  if (![9, 12].includes(f.phone.replace(/\D/g, '').length)) return showErr('phone');
  busy = true; $('[data-act=send]').disabled = true; okey ||= crypto.randomUUID();
  try {
    const o = await api('/api/orders', { ...f, key: okey, lang, items: cart });
    tokens = [o.token, ...tokens].slice(0, 30); store.set('tokens', tokens); store.set('form', { type: f.type, pay: f.pay, name: f.name, phone: f.phone, address: f.address });
    cart = []; okey = null; f.comment = ''; save(); update(); tg?.HapticFeedback?.notificationOccurred?.('success');
    await orders(`<p class="note"><b>${t('done')(o.id)}</b><br>${t('soon')}</p>`);
  } catch (e) { if (['unavailable', 'closed', 'bad_item'].includes(e.message)) await load().catch(() => {}); if (cart.length) checkout(); else close(); showErr(e.message); }
  finally { busy = false; const b = $('[data-act=send]'); if (b && M.isOpen) b.disabled = f.type === 'delivery' && subtotal() < M.settings.minOrder; }
}
let olist = [];
async function orders(head = '') {
  const draw = () => sheet(head + (olist.length ? olist.map((o, n) => { const s = t('st')[o.status]; return `<div class="line"><div class="row"><b>№${o.id} · ${Array.isArray(s) ? s[+(o.type === 'pickup')] : s}</b><b class="sum">${money(o.total)}</b></div><small>${o.items.map(i => `${i.q} × ${esc(N(i.name))}`).join(', ')}</small><br><button class="link" data-act="again" data-n="${n}">${t('again')}</button></div>`; }).join('') : `<p class="mut">${t('noorders')}</p>`), 'orders', t('orders'));
  const get = async () => { olist = await api('/api/orders/list', { tokens }); };
  try { await get(); } catch { if (!olist.length) return toast(t('net')); }
  draw(); timer = setInterval(async () => { if (view !== 'orders' || !dlg.open || document.hidden) return; const was = JSON.stringify(olist); try { await get(); if (was !== JSON.stringify(olist)) { orders(head); } } catch {} }, 10000);
}
async function load() { M = await api('/api/menu'); const n = cart.length; cart = cart.filter(valid); save(); if (app.children.length > 1) update(); if (cart.length < n) toast(t('gone')); }
const acts = {
  cat: d => { const e = $('#c-' + d.id); if (e) e.scrollIntoView({ behavior: 'smooth' }); },
  prod: d => { sel = { id: d.id, v: P(d.id).variants[0].id, a: [], q: 1 }; product(); },
  variant: d => { sel.v = d.id; product(); }, addon: d => { sel.a = sel.a.includes(d.id) ? sel.a.filter(x => x !== d.id) : [...sel.a, d.id].sort(); product(); },
  'q-': () => { sel.q = Math.max(1, sel.q - 1); product(); }, 'q+': () => { sel.q = Math.min(50, sel.q + 1); product(); },
  add: () => { const { q: n, ...i } = sel; put(i, n); close(); update(); tg?.HapticFeedback?.impactOccurred?.('light'); },
  cart: () => sheet(cartBox(), 'cart', t('cart')),
  inc: d => { put(cart[d.n], 1); update(); view === 'cart' && dlg.open && acts.cart(); }, dec: d => { put(cart[d.n], -1); update(); view === 'cart' && dlg.open && acts.cart(); },
  checkout: () => { f.name ||= me.name || ''; f.phone ||= me.phone || ''; checkout(); }, set: d => { f[d.k] = d.v; okey = null; checkout(); }, send, close, orders: () => orders(),
  about: () => { const s = M.settings; sheet(`${N(s.about) ? `<p>${esc(N(s.about))}</p>` : ''}<p>${esc(N(s.address))}</p><p><a class="link" href="tel:${esc(s.phone)}">${esc(s.phone)}</a></p><p>${s.open}-${s.close}</p><p><a class="link" target="_blank" rel="noopener" href="https://yandex.uz/maps/?pt=${s.lng},${s.lat}&z=16">Yandex Maps</a></p>`, 'about', t('about')); },
  geo: () => { const ok = (a, b) => { f.lat = a; f.lng = b; okey = null; checkout(); }, no = () => toast(t('geono')), L = tg?.LocationManager;
    if (inTg && L && tg.isVersionAtLeast('8.0')) L.init(() => L.isLocationAvailable ? L.getLocation(p => p ? ok(p.latitude, p.longitude) : no()) : no());
    else navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(p.coords.latitude, p.coords.longitude), no, { timeout: 10000 }) : no(); },
  contact: () => tg.requestContact(async y => { if (!y) return; for (let i = 0; i < 6; i++) { await new Promise(r => setTimeout(r, 1000)); me = await api('/api/me', {}).catch(() => me); if (me.phone) { f.phone = me.phone; return view === 'checkout' && checkout(); } } }),
  again: d => { let miss = 0; for (const i of olist[d.n].items) { const c = { id: i.id, v: i.v, a: i.a }; valid(c) ? put(c, i.q) : miss++; } update(); if (miss) toast(t('gone')); cart.length ? acts.cart() : close(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) acts[b.dataset.act](b.dataset); else if (e.target === dlg) close(); });
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; $('#menu').innerHTML = sections(); $('#hero').hidden = !!q; } const k = e.target.dataset.f; if (k) { $('#err').textContent = ''; f[k] = e.target.value; okey = null; if (k === 'address') { f.lat = f.lng = undefined; const g = $('[data-act=geo]'); if (g) g.textContent = t('geo'); } } });
document.addEventListener('change', e => { if (e.target.id === 'lang') { lang = e.target.value; store.set('lang', lang); render(); } });
dlg.addEventListener('close', () => { clearInterval(timer); view = null; inTg && tg.BackButton?.hide(); });
let tick; addEventListener('scroll', () => { if (tick) return; tick = requestAnimationFrame(() => { tick = 0; let cur; document.querySelectorAll('section[id]').forEach(s => { if (s.getBoundingClientRect().top < 140) cur = s.id.slice(2); }); document.querySelectorAll('nav button').forEach((b, i) => { const on = cur ? b.dataset.id === cur : !i; if (on && b.getAttribute('aria-current') !== 'true') { const n = b.parentElement; n.scrollLeft = b.offsetLeft - n.clientWidth / 2 + b.offsetWidth / 2; } b.setAttribute('aria-current', on); }); }); }, { passive: true });
document.documentElement.toggleAttribute('data-dark', inTg ? tg.colorScheme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches);
if (inTg) { tg.ready(); tg.expand(); tg.BackButton?.onClick(close); tg.onEvent('themeChanged', () => document.documentElement.toggleAttribute('data-dark', tg.colorScheme === 'dark')); }
async function start() { try { await load(); render(); if (inTg) me = await api('/api/me', {}).catch(() => ({})); } catch (e) { console.error(e); app.innerHTML = `<div class="wrap" style="padding-top:40px"><p>${t('net')}</p><br><button class="main" onclick="location.reload()">${t('retry')}</button></div>`; } }
start(); setInterval(() => { if (!document.hidden && !dlg.open && M) load().catch(() => {}); }, 60000);
})();
