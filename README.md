# WAR-BOTS · Módulo 4: Arena de Combate 1v1

Backend en Node.js, Express y MongoDB. Base de datos: `arena_combate_db`.

- Producción: https://m4-arena-combate.onrender.com
- Estado: https://m4-arena-combate.onrender.com/health
- Ruta base: `/api/v1/arena`

## Correr en local (Node 20+)

    cd backend
    npm install
    cp .env.example .env   # completar MONGO_URI
    npm run dev
    npm test

## Variables de entorno

| Variable | Uso |
|---|---|
| `MONGO_URI` | Cadena de conexión de MongoDB Atlas |
| `USAR_MOCKS` | `true`: Garaje y Chatarrería simulados. `false`: módulos reales |
| `GARAJE_URL` | https://m3-garaje-billetera.onrender.com |
| `CHATARRERIA_URL` | URL pública del Módulo 2 (pendiente) |
| `PORT` | Solo en local (3004). Render lo asigna solo |

Nunca subir `.env` al repositorio.

## Despliegue en Render

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`
- Branch: `main`, con Auto-Deploy activado
- En MongoDB Atlas, Network Access debe permitir las IP de salida de Render

## APIs

| # | Método y ruta |
|---|---|
| 31 | POST /combates/crear |
| 32 | POST /combates/ejecutar-asalto |
| 33 | GET /combates/:id/estado |
| 34 | POST /combates/:id/finalizar |
| 35 | PUT /liquidacion/premios |
| 36 | POST /liquidacion/embargos |
| 37 | GET /ranking/global |
| 38 | GET /combates/historial |
| 39 | POST /simulacion/rapida |
| 40 | POST /webhooks/suscribir |

Las APIs se incorporan por ramas; puede que no todas estén disponibles todavía.

## Flujo de trabajo (Git Flow)

`main` (producción), `develop` (integración), `feature/*`, `release/*` y `hotfix/*`.
