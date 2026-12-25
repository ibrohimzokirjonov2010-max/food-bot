// Boshlang'ich menyu. Birinchi ishga tushganda bazaga yoziladi, keyin /admin orqali o'zgartiriladi.
const n = (uz, ru, en) => ({ uz, ru, en });
const v = (id, label, price) => ({ id, name: typeof label === 'string' ? n(label, label.replace('kg', 'кг').replace(/(\d) g$/, '$1 г').replace('L', 'л'), label) : label, price });
const one = price => [v('std', '', price)];
const cheese = price => [{ id: 'cheese', name: n('Pishloq', 'Сыр', 'Cheese'), price }];

export const categories = [
  { id: 'bbq', emoji: '🍗', name: n('Tovuq', 'Курица', 'Chicken') },
  { id: 'sandwich', emoji: '🥪', name: n('Sendvichlar', 'Сэндвичи', 'Sandwiches') },
  { id: 'fast', emoji: '🍔', name: n('Fastfud', 'Фастфуд', 'Fast food') },
  { id: 'drinks', emoji: '🥤', name: n('Ichimliklar', 'Напитки', 'Drinks') },
  { id: 'hot', emoji: '☕', name: n('Issiq ichimliklar', 'Горячие напитки', 'Hot drinks') },
  { id: 'sauce', emoji: '🥫', name: n('Souslar', 'Соусы', 'Sauces') },
];

const p = (id, cat, emoji, name, desc, variants, addons = [], tags = '') => ({ id, cat, emoji, name, desc, variants, addons, tags });
const none = n('', '', '');
export const products = [
  p('wings', 'bbq', '🍗', n('BBQ qanotlar', 'Крылышки BBQ', 'BBQ wings'), n('Tovuq qanotlari, barbekyu sousi, ziravorlar', 'Куриные крылья, соус барбекю, специи', 'Chicken wings, barbecue sauce, spices'), [v('300', '300 g', 40000), v('500', '500 g', 60000), v('700', '700 g', 80000), v('1000', '1 kg', 110000)], [], 'tovuq kurica chicken'),
  p('toast', 'sandwich', '🥪', n('Toster', 'Тостер', 'Toastie'), none, one(28000), cheese(2000), 'sendvich'),
  p('club', 'sandwich', '🥪', n('Klub sendvich', 'Клаб-сэндвич', 'Club sandwich'), none, one(38000), [{ id: 'fries', name: n('Kartoshka fri', 'Картофель фри', 'Fries'), price: 2000 }]),
  p('zinger', 'fast', '🍔', n('Chiken zinger', 'Чикен зингер', 'Chicken zinger'), none, one(25000), cheese(3000), 'burger gamburger tovuq'),
  p('fishburger', 'fast', '🍔', n('Fish burger', 'Фиш бургер', 'Fish burger'), none, one(28000), [], 'baliq ryba gamburger'),
  p('shawarma', 'fast', '🌯', n('Dubay shaurma', 'Шаурма Дубай', 'Dubai shawarma'), none, one(30000), cheese(5000), 'lavash shaverma doner'),
  p('fishlavash', 'fast', '🌯', n('Fish lavash', 'Фиш лаваш', 'Fish lavash'), none, one(30000), [], 'baliq ryba shaurma'),
  p('haggy', 'fast', '🥖', n('Xaggi', 'Хагги', 'Haggy'), none, one(30000), cheese(3000), 'sendvich'),
  p('chickenbaguette', 'fast', '🥖', n('Tovuqli baget', 'Багет с курицей', 'Chicken baguette'), none, one(35000)),
  p('stripsbaguette', 'fast', '🥖', n('Strips baget', 'Багет со стрипсами', 'Strips baguette'), none, one(40000), [], 'tovuq'),
  p('fishtoast', 'fast', '🥪', n('Fish toster', 'Фиш тостер', 'Fish toastie'), none, one(30000), [], 'baliq ryba'),
  p('hotdogbbq', 'fast', '🌭', n('Hot-dog BBQ', 'Хот-дог BBQ', 'BBQ hot dog'), none, one(25000), [], 'xotdog hotdog'),
  p('hotdogca', 'fast', '🌭', n('Hot-dog Kanada', 'Хот-дог Канада', 'Canadian hot dog'), none, one(20000), [], 'xotdog hotdog'),
  p('strips', 'bbq', '🍗', n('Strips', 'Стрипсы', 'Strips'), none, one(40000), [], 'tovuq kurica'),
  p('nuggets', 'bbq', '🍗', n('Naggets', 'Наггетсы', 'Nuggets'), none, one(25000), [], 'tovuq kurica'),
  p('fries', 'fast', '🍟', n('Kartoshka fri', 'Картофель фри', 'Fries'), none, [v('150', '150 g', 20000), v('200', n('200 g, ziravorli', '200 г, со специями', '200 g, seasoned'), 25000)], [], 'free kartofel'),
  p('lemon', 'drinks', '🍋', n('Limon sharbati', 'Лимонад', 'Lemonade'), none, [v('05', '0.5 L', 15000), v('1', '1 L', 25000)]),
  p('ayran', 'drinks', '🥛', n('Ayron', 'Айран', 'Ayran'), none, [v('05', '0.5 L', 15000), v('1', '1 L', 25000)]),
  p('icetea', 'drinks', '🧃', n('Muzli choy', 'Холодный чай', 'Iced tea'), none, one(15000), [], 'aysti ice tea'),
  p('fusetea', 'drinks', '🧋', n('Fuse Tea', 'Fuse Tea', 'Fuse Tea'), none, [v('05', '0.5 L', 10000), v('1', '1 L', 15000)], [], 'fyusti choy'),
  p('cola', 'drinks', '🥤', n('Kola', 'Кола', 'Cola'), none, [v('05', '0.5 L', 10000), v('1', '1 L', 15000)], [], 'coca kola'),
  p('coffee', 'hot', '☕', n('3 tasi 1 da qahva', 'Кофе 3 в 1', '3-in-1 coffee'), none, one(10000), [], 'kofe'),
  p('teaberry', 'hot', '🫖', n('Malinali choy', 'Чай с малиной', 'Raspberry tea'), none, one(10000)),
  p('tealemon', 'hot', '🍵', n('Limonli choy', 'Чай с лимоном', 'Lemon tea'), none, one(8000)),
  p('tea', 'hot', '🍵', n('Choy', 'Чай', 'Tea'), none, one(5000)),
  p('garlic', 'sauce', '🧄', n('Sarimsoqli sous', 'Чесночный соус', 'Garlic sauce'), none, one(4000)),
  p('cheesesauce', 'sauce', '🧀', n('Pishloqli sous', 'Сырный соус', 'Cheese sauce'), none, one(4000)),
  p('ketchup', 'sauce', '🍅', n('Ketchup', 'Кетчуп', 'Ketchup'), none, one(4000)),
];

export const settings = {
  brand: 'Food Bot', phone: '+998000000000', address: n('Manzilni admin panelda kiriting', 'Укажите адрес в админ-панели', 'Set the address in the admin panel'),
  about: n('', '', ''), lat: 41.3111, lng: 69.2797, radiusKm: 10,
  open: '10:00', close: '02:00', paused: false,
  fee: 15000, freeFrom: 150000, minOrder: 40000, etaDelivery: '40-60', etaPickup: '15-20',
};
