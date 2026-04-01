# ⬇ VDL — Video Downloader Web

Descargador de videos web. Frontend en React + Tailwind, backend en Node.js + yt-dlp.

## 🗂 Estructura

```
vdl-app/
├── frontend/          ← React + Vite + Tailwind  →  Vercel / Netlify
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   ├── package.json
│   └── vite.config.js
├── backend/           ← Node.js + Express + yt-dlp  →  Railway / Render
│   ├── src/
│   │   └── index.js
│   └── package.json
└── README.md
```

---

## 🚀 Desarrollo local

### 1. Requisitos previos
- Node.js 18+
- Python + yt-dlp: `pip install yt-dlp`
- ffmpeg instalado y en PATH

### 2. Instalar dependencias
```bash
cd frontend && npm install
cd ../backend && npm install
```

### 3. Levantar el backend
```bash
cd backend
npm run dev
# Corre en http://localhost:3001
```

### 4. Levantar el frontend (nueva terminal)
```bash
cd frontend
npm run dev
# Abre http://localhost:5173
```

El proxy de Vite redirige `/api/*` → `localhost:3001` automáticamente.

---

## ☁️ Deploy en producción

### Backend → Railway (gratis)

1. Ve a [railway.app](https://railway.app) y crea una cuenta
2. **New Project → Deploy from GitHub repo**
3. Selecciona tu repo, elige la carpeta `backend` como root
4. Railway detecta Node.js automáticamente
5. En **Settings → Build Command** pon:
   ```
   npm install && pip install yt-dlp
   ```
6. En **Variables** agrega:
   ```
   FRONTEND_URL = https://tu-app.vercel.app
   ```
7. Copia la URL que te da Railway (ej: `https://vdl-backend.railway.app`)

### Frontend → Vercel (gratis)

1. Ve a [vercel.com](https://vercel.com) y conecta tu GitHub
2. **New Project → Import** tu repo
3. En **Root Directory** selecciona `frontend`
4. En **Environment Variables** agrega:
   ```
   VITE_API_URL = https://vdl-backend.railway.app
   ```
5. Haz clic en **Deploy**
6. ¡Listo! Tendrás una URL pública como `https://vdl.vercel.app`

### Backend → Render (alternativa gratis)

El archivo `render.yaml` ya está configurado.
1. Ve a [render.com](https://render.com)
2. **New → Blueprint** → conecta tu repo
3. Render leerá el `render.yaml` automáticamente

---

## 🔧 Variables de entorno

| Variable | Dónde | Descripción |
|----------|-------|-------------|
| `VITE_API_URL` | frontend | URL completa del backend desplegado |
| `PORT` | backend | Puerto (Railway/Render lo asignan solos) |
| `FRONTEND_URL` | backend | URL del frontend para CORS |

---

## 📝 Notas importantes

- **yt-dlp** debe estar instalado en el servidor del backend
- **ffmpeg** también es necesario para fusionar audio+video
- Railway y Render permiten instalar Python packages en el build command
- Los archivos se eliminan del servidor automáticamente tras la descarga
- Plan gratuito de Railway/Render tiene límites de horas mensuales
