# حافظه ابری Aghil Worker

- Worker: `aghil-worker`
- Endpoint: `https://aghil-worker.aghilechresh83.workers.dev`
- KV namespace: `AGHIL_WORKER_MEMORY`
- Binding در Worker: `MEMORY`
- Workers AI binding: `AI`

هر مرورگر یک `clientId` تصادفی پایدار در localStorage می‌سازد. تاریخچهٔ آخرین ۲۰ پیام و حداکثر ۱۰۰ یادداشت در KV جداگانهٔ همان شناسه نگهداری می‌شوند.

## API
- `GET /` وضعیت Worker
- `POST /api/chat` بدنه: `{ clientId, message, worker, memory }`
- `GET /api/memory?clientId=...` خواندن حافظه
- `POST /api/memory` افزودن یادداشت: `{ clientId, memory: { text } }`

## نکته
حافظهٔ هر شناسه در KV ذخیره می‌شود. برای بازیابی در دستگاه دیگر باید همان clientId را منتقل کرد؛ شناسهٔ دستگاه جدید به‌صورت پیش‌فرض حافظهٔ جداگانه می‌سازد.
