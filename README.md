# MiMo Code Web Shell

یه wrapper وب برای Xiaomi MiMo Code CLI. ترمینال TUI میمو رو می‌بره توی مرورگر با xterm.js.

## ساختار

- `server.js` — بک‌اند Node.js با Express + WebSocket + node-pty
- `public/` — فرانت‌اند (xterm.js + CSS + app.js)
- `Dockerfile` — بسته‌بندی برای Railway/Render/Fly
- `railway.json` — تنظیمات Railway
- `start.sh` — entrypoint داخل کانتینر

## اجرای محلی (روی سیستم خودت)

```bash
# 1. نصب mimo CLI
curl -fsSL https://mimo.xiaomi.com/install | bash

# 2. وابستگی‌ها
npm install

# 3. اجرا
node server.js
# سرو روی http://localhost:3000
```

اگه می‌خوای از یه دستگاه دیگه وصل بشی:

```bash
npx localtunnel --port 3000
# یا
ngrok http 3000
```

## Deploy روی Railway

1. اکانت Railway بساز: https://railway.app
2. از dashboard: **New Project → Deploy from GitHub Repo** (repo رو push کن)
   یا **Empty Project → Settings → Add Plugin → GitHub**
3. Railway خودش Dockerfile رو می‌سازه و deploy می‌کنه
4. از **Settings → Networking → Generate Domain** یه دامنه عمومی بگیر

### Deploy از CLI (سریع‌تر)

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Volume برای mimo workspace

برای اینکه فایل‌هایی که میمو می‌سازه بمونه:
- Railway → New → Database → Volume
- mount path: `/data`
- ENV var: `MIMO_WORKDIR=/data`

## نکات

- `mimo` CLI با flag های `--trust --never-ask` اجرا می‌شه که trust prompt رو رد می‌کنه
- WebSocket از همون پورت HTTP سرو می‌شه (Express upgrade)
- همه چیز توی یه container می‌ره: Node + mimo binary + frontend

## Troubleshooting

- **Container crashed?** → Railway logs رو چک کن. معمولاً مشکل از CDN شیائومیه
- **403 از MiMo؟** → Cloud IP بلاک شده. یه VPN residential بزن یا custom provider تنظیم کن
- **WebSocket قطع می‌شه؟** → Railway free tier محدودیت connection داره. Plan رو ارتقا بده
