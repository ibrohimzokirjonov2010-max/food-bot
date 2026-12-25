# Ovqat buyurtma boti

**Namuna sayt:** https://ibrohimzokirjonov2010-max.github.io/food-bot/

![Kompyuter](docs/desktop.png)

<img src="docs/mobile.png" width="300" alt="Telefon">

Telegram bot, mini-ilova (telefon va kompyuter) va admin panel. Qo'shimcha kutubxona kerak emas, faqat Node.js 22.13 yoki yangiroq.

## Ishga tushirish

1. @BotFather da `/newbot` yozib, yangi bot oching va tokenni oling. Tokenni hech kimga yubormang.
2. `.env.example` faylidan `.env` nomli nusxa oling va to'ldiring. `ADMIN_PASSWORD` kamida 10 belgi: harf, raqam va belgilar (kirillcha emas).
3. `npm start` buyrug'ini bering. Sayt http://localhost:3000 da, admin panel `/admin` da ochiladi.
4. Telegram ichida menyu ochilishi uchun serverga https domen ulang va `PUBLIC_URL` ga yozing.
5. Buyurtmalar guruhini oching, botni qo'shing, `/id` yozing. Chiqqan raqamni `ADMIN_CHAT_ID` ga yozib, botni qayta ishga tushiring. Guruhdagi har bir odam buyurtma holatini o'zgartira oladi, shuning uchun faqat xodimlarni qo'shing.

## Birinchi kuni

`/admin` da: nom, telefon, manzil, koordinata, ish vaqti, yetkazish narxi, eng kam summa. Menyu bo'limida narxlarni tekshiring va o'z rasmlaringizni yuklang.

## Bilib qo'ying

- `data/` papkasi baza va rasmlar. Zaxira nusxasini oling. Hostingda doimiy disk bo'lishi shart, aks holda qayta ishga tushganda ma'lumot o'chadi.
- Server Nginx yoki hosting proksisi ortida bo'lsa `TRUST_PROXY=1`.
- Bir vaqtda faqat bitta nusxa ishlasin.
- To'lov: naqd yoki joyida karta. Click/Payme uchun ular bilan shartnoma kerak, hozir ulanmagan.
- Tekshiruv: `npm test`. Serversiz demo: `node demo.mjs` (`docs/index.html` ni yangilaydi, GitHub Pages shuni ko'rsatadi).
