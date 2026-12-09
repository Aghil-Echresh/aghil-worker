# Cloudflare Workers & Persistent Memory Inventory

Last audited: 2026-12-10
GitHub owner: Aghil-Echresh

## Cloudflare account inventory

The Cloudflare account currently exposes three Worker scripts:

| Worker | Runtime type | Persistent storage | Status |
|---|---|---|---|
| `aghil-worker` | Module Worker | KV `AGHIL_WORKER_MEMORY` via `MEMORY` | Deployed; AI binding configured |
| `ai-voice-worker` | Module Worker | KV `AI_VOICE_APP_MEMORY` via `MEMORY` | Deployed; requires `OPENAI_API_KEY` secret for model responses |
| `rough-credit-4805` | Static asset Worker | None | Existing asset-only deployment; no chat/session state detected |

Two KV namespaces were created and bound to the two code Workers. No D1 databases were present during the audit.

## GitHub repositories assessed

### Cloudflare Worker code with memory

1. `Aghil-Echresh/aghil-worker`
   - Active canonical Worker project.
   - Per-browser stable client ID.
   - Last 20 chat messages and up to 100 memory notes persisted in KV.
   - Frontend configured to call the deployed Worker.
   - Health endpoint: `GET /`.
   - Memory endpoints: `GET/POST /api/memory`.

2. `Aghil-Echresh/ai_voice_app`
   - Active voice assistant frontend and Worker source.
   - Per-browser stable client ID.
   - Last 20 messages persisted in KV.
   - Frontend restores prior messages from `GET /api/memory`.
   - Requires Cloudflare Secret `OPENAI_API_KEY`; this secret was not present at audit time and must be added by the account owner.

### Legacy or archived Worker source, not separately deployed

3. `Aghil-Echresh/aghil-worker-old`
   - Legacy copy of the Aghil Worker dashboard and a demo-only Worker.
   - No active Cloudflare deployment was found for this repository.
   - Do not deploy as a second production service; use `aghil-worker` as canonical.

4. `Aghil-Echresh/-aghil-private-archive`
   - Contains archived worker source/attachments and notes.
   - Not treated as a live application or separately deployed Worker.

### Projects that already have a different persistence system

5. `Aghil-Echresh/Sara-AI-Persona`
   - Sara chat and memory use Supabase Edge Functions and PostgreSQL.
   - The `sara-memory` function scopes memory by authenticated user ID.
   - Do not create a duplicate Cloudflare KV memory store for this app.

6. `Aghil-Echresh/whatsapp-chatgpt-bot-official`
   - Node/Express service, not a Cloudflare Worker.
   - MongoDB collections already persist messages, users, and processed message IDs when `MONGODB_URI` is configured.
   - It falls back to in-memory maps when MongoDB is unavailable; production should provide MongoDB.

7. `Aghil-Echresh/supermarket-komil`
   - Node/Express + SQLite service, not a Cloudflare Worker.
   - Existing app data is stored in SQLite; no Worker memory binding is appropriate for this repository.

## Verification limits and outstanding actions

- Cloudflare API confirmed that the two code Workers were deployed, their KV bindings exist, and their workers.dev subdomains are enabled.
- Public HTTP health checks could not be completed from the available inspection path, so runtime request/response behavior is not marked fully verified.
- Add `OPENAI_API_KEY` as a Cloudflare Secret to `ai-voice-worker`. Never commit the secret to GitHub.
- Browser-based memory is scoped to the browser's client ID. Cross-device synchronization is not implemented.
- No archived or non-Worker project was automatically migrated. This avoids creating duplicate or incompatible storage systems.
