# BD Project Hub — React + Tailwind + Supabase

App de gestión de proyectos comerciales para el equipo de Business Development (AMMI Group).

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Vite |
| Estilos | Tailwind CSS v3 |
| Estado global | Zustand |
| Routing | React Router v6 |
| Base de datos | Supabase (PostgreSQL) |
| Deploy | Vercel |
| Repo | GitHub |

---

## Estructura del proyecto

```
bd-hub/
├── public/
├── src/
│   ├── components/        ← UI reutilizable
│   │   ├── Badge.jsx
│   │   ├── Confirm.jsx
│   │   ├── Modal.jsx
│   │   ├── Navbar.jsx
│   │   └── ProgressBar.jsx
│   ├── lib/
│   │   ├── db.js          ← Capa de datos unificada (localStorage ↔ Supabase)
│   │   ├── helpers.js     ← Utilidades: badges, formato, fechas
│   │   ├── localStorage.js← Persistencia Fase 1 + seed data
│   │   └── supabase.js    ← Cliente Supabase
│   ├── pages/
│   │   ├── Budget.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Gantt.jsx
│   │   ├── Proyectos.jsx
│   │   └── Tareas.jsx
│   ├── store/
│   │   └── useStore.js    ← Zustand store global
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

---

## Fase 1 — Desarrollo local con localStorage

### Requisitos
- Node.js 18+
- npm 9+

### Instalación

```bash
# 1. Clonar el repo
git clone https://github.com/SussieAmmi/BDProjectControl.git
cd BDProjectControl

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Instalar dependencias
npm install

# 4. Levantar servidor de desarrollo
npm run dev
```

La app corre en `http://localhost:5173` con datos de prueba en localStorage.

---

## Fase 2 — Migración a Supabase

### 1. Crear tablas en Supabase

Ejecutar en el SQL Editor de tu proyecto Supabase:

```sql
create table projects (
  id text primary key,
  nombre text, pm text, equipos text,
  inicio text, deadline text, avance integer default 0,
  estado text, prioridad text, hito text, hito_fecha text,
  budget numeric default 0, comprometido numeric default 0, ejercido numeric default 0,
  workroom text, notas text,
  created_at timestamptz default now()
);

create table tasks (
  id bigint generated always as identity primary key,
  proj_id text references projects(id) on delete cascade,
  nombre text, desc text, responsable text, equipo text,
  fecha_est text, deadline text, estado text, prioridad text,
  avance integer default 0, notas text,
  created_at timestamptz default now()
);

create table milestones (
  id bigint generated always as identity primary key,
  proj_id text, fecha text, desc text, responsable text, estado text,
  created_at timestamptz default now()
);

create table risks (
  id bigint generated always as identity primary key,
  proj_id text, nivel text, desc text, owner text, accion text, estado text,
  created_at timestamptz default now()
);

-- RLS policies (acceso público para la app)
alter table projects   enable row level security;
alter table tasks      enable row level security;
alter table milestones enable row level security;
alter table risks      enable row level security;

create policy "public" on projects   for all using (true) with check (true);
create policy "public" on tasks      for all using (true) with check (true);
create policy "public" on milestones for all using (true) with check (true);
create policy "public" on risks      for all using (true) with check (true);
```

### 2. Configurar variables de entorno

Edita tu `.env`:

```env
VITE_SUPABASE_URL=https://yhwkhglrigakwercpjpv.supabase.co
VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
VITE_USE_SUPABASE=true
```

**Donde encontrar la Anon Key:**
Supabase Dashboard → Settings → API → `anon public`

### 3. Verificar

```bash
npm run dev
```

Si todo está correcto, los datos se guardarán en Supabase. No se requiere cambio de código — el switch es el flag `VITE_USE_SUPABASE`.

---

## Fase 3 — Deploy en Vercel

### 1. Subir a GitHub

```bash
git init   # si aún no está inicializado
git remote add origin https://github.com/SussieAmmi/BDProjectControl.git
git add .
git commit -m "feat: migración a React + Tailwind + Supabase"
git push -u origin main
```

### 2. Importar en Vercel

1. Ir a [vercel.com/new](https://vercel.com/new)
2. **Import Git Repository** → seleccionar `SussieAmmi/BDProjectControl`
3. Framework Preset: **Vite** (detectado automáticamente)
4. Build Command: `npm run build`
5. Output Directory: `dist`

### 3. Variables de entorno en Vercel

En **Settings → Environment Variables** agregar:

| Variable | Valor |
|----------|-------|
| `VITE_SUPABASE_URL` | `https://yhwkhglrigakwercpjpv.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | tu anon key |
| `VITE_USE_SUPABASE` | `true` |

6. Click **Deploy** → Vercel hace el build y publica.

Cada `git push` a `main` despliega automáticamente.

---

## Pendientes / mejoras futuras

- [ ] Autenticación con Supabase Auth (cada PM ve solo sus proyectos)
- [ ] Real-time subscriptions (ver cambios de otros usuarios en vivo)
- [ ] Notificaciones por email cuando una tarea vence
- [ ] Rango de fechas del Gantt configurable
- [ ] Exportar a Excel/PDF desde la app
- [ ] Modo oscuro
