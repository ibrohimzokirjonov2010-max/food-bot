// Serversiz ko'rish uchun bitta faylli demo yasaydi: node demo.mjs
import fs from 'node:fs';
import { categories, products, settings } from './menu.js';
const r = f => fs.readFileSync(new URL('./public/' + f, import.meta.url), 'utf8');
const M = { settings, categories, isOpen: true, products: products.map(p => ({ ...p, available: true })) };
const mock = `window.__DEMO__=(()=>{const M=${JSON.stringify(M)},O=[];return{api:async(p,b)=>{if(p==='/api/menu')return structuredClone(M);if(p==='/api/orders/list')return structuredClone(O);if(p==='/api/me')return{};
const items=b.items.map(i=>{const x=M.products.find(q=>q.id===i.id);return{...i,name:x.name,sum:i.q*(x.variants.find(v=>v.id===i.v).price+i.a.reduce((s,a)=>s+x.addons.find(y=>y.id===a).price,0))}}),sub=items.reduce((s,i)=>s+i.sum,0),o={id:O.length+1,token:'t',status:'new',type:b.type,items,total:sub+(b.type==='delivery'&&sub<M.settings.freeFrom?M.settings.fee:0)};O.unshift(o);setTimeout(()=>o.status='accepted',8000);setTimeout(()=>o.status='cooking',20000);return structuredClone(o)}}})();`;
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/index.html', r('index.html').replace('<script src="https://telegram.org/js/telegram-web-app.js"></script>', '').replace('<link rel="stylesheet" href="/style.css">', () => `<style>${r('style.css')}</style>`).replace('<script src="/app.js"></script>', () => `<script>${mock.replace(/</g, '\\u003c').replace(/\\u003cM\./g, '<M.')}</script><script>${r('app.js')}</script>`).replace('<script src="/art.js"></script>', () => `<script>${r('art.js')}</script>`));
