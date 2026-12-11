# AI Bots hub — how to add a bot

The **AI Bots** sidebar group (below *Andrés the Robot*) is a home for standalone
external AI bots the owner connects to, converses with, and builds tests/apps
against their APIs. The hub is **data-driven**: the sidebar and routing come from
one registry, so adding a bot is small and mechanical.

First bot: **Nora AI** (Nuance Labs) — a supervised relay where Andrés drafts each
turn, you approve/relay it, and paste the reply back (backend `/api/andres/nora/*`).

## Where things live
| Piece | File |
|---|---|
| Registry (single source of truth) | `frontend/src/ai-bots/botsRegistry.js` |
| Shared module header | `frontend/src/ai-bots/BotShell.jsx` |
| Key → component router | `frontend/src/ai-bots/AiBotsRouter.jsx` |
| Frontend module template | `frontend/src/ai-bots/_TemplateBot.jsx` |
| Backend router template (optional) | `backend/routers/_bot_template.py.txt` |
| Sidebar group (reads the registry) | `frontend/src/Sidebar.jsx` (`ai-bots`) |
| Routing (reads `BOT_KEYS`) | `frontend/src/App.jsx` |
| i18n | `frontend/src/i18n/locales/{en,es,no}/common.json` (`sidebar.*`, `aiBots.*`, per-bot) |

## Recipe (5 steps)
1. **Register the bot** — add an entry to `botsRegistry.js`:
   ```js
   { key: "my-bot", labelKey: "sidebar.myBot", icon: "robot", emoji: "🤖",
     url: "https://example.ai", apiStatus: "none" }
   ```
   `apiStatus`: `none` (no API / manual), `signup` (API behind a sign-up, like Nora),
   `available` (API configured — build apps/tests on it).
2. **Sidebar label** — add `sidebar.myBot` to `common.json` in **EN/ES/NO**. If `icon`
   is a new name, add its emoji to the `icons` map in `Sidebar.jsx`.
   → The sidebar item now appears automatically under **AI Bots**.
3. **Build the module** — copy `_TemplateBot.jsx` → `MyBot.jsx`, wrap your UI in
   `<BotShell bot={getBot("my-bot")} …>`. Reuse an existing interaction if it fits
   (Nora reuses `andres-robot/NoraDialogue`).
4. **Route it** — add one line to `AiBotsRouter.jsx`: `COMPONENTS["my-bot"] = MyBot;`
   → Routing works automatically (App.jsx delegates every `BOT_KEYS` section here).
5. **Backend (optional)** — if the bot needs server state or API calls, copy
   `backend/routers/_bot_template.py.txt` → `backend/routers/my_bot.py`, add a
   collection in `db.py`, and register it in `app.py` (block shown in the template).

## Rules (carried from the rest of the repo)
- **No credentials in code.** API keys come from env vars (`os.getenv("MYBOT_API_KEY")`),
  never committed, never entered by the assistant. If the bot has no API, keep the
  interaction manual/supervised — do not automate a third-party login.
- **Be honest in the UI** about what is real vs simulated (see Nora's banners).
- **Minimal & tested** — add offline tests for any new backend router.

## Validate
- `node -e "require('@babel/core').transformFileSync('src/ai-bots/MyBot.jsx',{presets:['@babel/preset-react']})"` (JSX parses)
- i18n JSON valid + keys present in all three locales
- Backend (if added): routes register + offline tests pass
