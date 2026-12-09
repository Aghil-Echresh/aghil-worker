# ⚡ Aghil Worker

داشبورد دستیار هوشمند با بک‌اند Cloudflare Workers AI و حافظهٔ پایدار Cloudflare KV.

## استقرار فعال
- Worker: `aghil-worker`
- Endpoint: https://aghil-worker.aghilechresh83.workers.dev
- KV: `AGHIL_WORKER_MEMORY` با binding به نام `MEMORY`
- AI binding: `AI` (Cloudflare Workers AI)
- API: `POST /api/chat`، `GET /api/memory` و `POST /api/memory`

هر مرورگر یک شناسهٔ تصادفی پایدار می‌سازد. تاریخچهٔ آخرین ۲۰ پیام و حداکثر ۱۰۰ یادداشت برای همان شناسه در KV ذخیره می‌شود. شناسه در localStorage نگهداری می‌شود.

## اجرا در Acode یا GitHub Pages
فایل‌های `index.html`، `config.js`، `app.js` و `memory.js` را کنار هم نگه دار. آدرس Worker از قبل در `config.js` تنظیم شده است. برای اجرای محلی از Preview سازگار با JavaScript و localStorage استفاده کن.

## API
- `GET /` وضعیت Worker
- `POST /api/chat` بدنه: `{ clientId, message, worker, memory }`
- `GET /api/memory?clientId=...` خواندن حافظه
- `POST /api/memory` افزودن یادداشت: `{ clientId, memory: { text } }`

## امنیت و محدودیت
کلیدهای API در کد یا GitHub قرار نمی‌گیرند. این نسخه از Workers AI استفاده می‌کند و برای هر کاربر شناسهٔ مجزا دارد. شناسهٔ مرورگر را پاک نکن، مگر اینکه بخواهی یک حافظهٔ تازه شروع کنی. انتقال حافظه بین دستگاه‌ها هنوز خودکار نیست.

جزئیات زیرساخت و وضعیت سایر پروژه‌ها در `CLOUDFLARE-WORKERS-INVENTORY.md` ثبت شده است.
