# Cómo subir este proyecto a Netlify

Netlify no ejecuta `node server.js`. El backend se convirtió en una
Netlify Function (`netlify/functions/chat.mjs`), que responde en `/api/chat`.
`src/backend/server.js` se queda igual para seguir probando en local.

## Opción A: con GitHub (recomendada)
1. Sube la carpeta completa a un repositorio de GitHub (el `.gitignore` ya excluye `.env`).
2. En Netlify: Add new site → Import an existing project → elige el repo.
3. Deja vacío "Base directory" y "Build command". Netlify lee `netlify.toml`.
4. Site configuration → Environment variables → agrega:
   - GEMINI_API_KEY = tu clave
   - GEMINI_MODEL = el modelo (opcional)
5. Deploys → Trigger deploy → Deploy site.

## Opción B: con Netlify CLI (sin GitHub)
    npm install -g netlify-cli
    cd asistente-academico
    netlify login
    netlify init        # o: netlify link
    netlify env:set GEMINI_API_KEY "tu_clave"
    netlify deploy --prod

Nota: arrastrar la carpeta a Netlify Drop solo publica archivos estáticos,
no publica funciones. Por eso el chat no respondía.

## Probar
- https://TU-SITIO.netlify.app/api/health  → debe responder {"ok":true,...}
