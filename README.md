# Product Planner

Aplicación web para que PMs gestionen proyectos de clientes, aspectos del producto, tareas y avance del equipo.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Prisma ORM](https://www.prisma.io/) + SQLite
- [NextAuth.js v5](https://next-auth.js.org/) (login con credenciales)

## Requisitos previos

- Node.js 18 o superior
- npm, yarn, pnpm o bun

## Instalación local

```bash
# 1. Clona/entra al proyecto
cd product-planner

# 2. Instala dependencias (esto también ejecuta prisma generate gracias a postinstall)
npm install

# 3. Crea el archivo de variables de entorno
cp .env.example .env
# Edita .env si lo necesitas; para desarrollo los valores por defecto sirven.

# 4. Aplica las migraciones de la base de datos SQLite
npx prisma migrate dev

# 5. Crea los usuarios de prueba
npm run seed

# 6. Inicia el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Cuentas de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| PM | `pm@example.com` | `pm123` |
| Equipo | `team@example.com` | `team123` |

## Funcionalidades del MVP

- Login básico con roles `PM` y `TEAM_MEMBER`.
- **PM**:
  - CRUD de proyectos de clientes.
  - CRUD de aspectos con peso e importancia.
  - CRUD de tareas con responsable, fecha límite, peso y estado.
  - Panel para crear usuarios del equipo.
- **Equipo**:
  - Vista "Mis tareas".
  - Cambiar estado de tareas: `TODO`, `IN_PROGRESS`, `DONE`, `IN_REWORK`.
  - Agregar observaciones y comentarios.
- Cálculo de avance ponderado a nivel aspecto y proyecto.
- Historial de observaciones y rechazos/retrabajo en cada tarea.

## Estructura del proyecto

```
product-planner/
├── app/                    # Rutas y páginas de Next.js
├── components/             # Componentes reutilizables (UI, formularios, nav)
├── lib/                    # Acciones de servidor, helpers y esquemas
├── prisma/
│   ├── schema.prisma       # Modelos de datos
│   ├── seed.ts             # Usuarios de prueba
│   └── migrations/         # Migraciones de Prisma
├── public/                 # Archivos estáticos
├── auth.ts                 # Configuración de NextAuth
├── middleware.ts           # Protección de rutas
└── .env.example            # Variables de entorno de ejemplo
```

## Variables de entorno

Copia `.env.example` a `.env` y configura:

| Variable | Descripción | Ejemplo local |
| --- | --- | --- |
| `DATABASE_URL` | Conexión a la base de datos | `file:./dev.db` |
| `NEXTAUTH_URL` | URL base de la app | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secreto para firmar sesiones | Genera uno seguro para producción |

> **Importante:** nunca subas el archivo `.env` al repositorio. Ya está incluido en `.gitignore`.

## Cómo subirlo a GitHub

Sigue estos pasos en tu terminal dentro de la carpeta `product-planner`:

```bash
# 1. Verifica que .env y la base de datos no estén trackeados
git status

# Si ves .env o prisma/dev.db como "Changes to be committed", sácalos:
# git rm --cached .env prisma/dev.db

# 2. Agrega todos los archivos del proyecto
git add .

# 3. Crea el primer commit
git commit -m "feat: MVP Product Planner con autenticación, proyectos, aspectos y tareas"

# 4. Crea el repositorio en GitHub (vacío, sin README ni .gitignore)
# Desde la web de GitHub: New repository → dale nombre → Create repository

# 5. Conecta tu repo local con GitHub (reemplaza USUARIO/NOMBRE_REPO)
git remote add origin https://github.com/USUARIO/NOMBRE_REPO.git

# 6. Sube el código
git branch -M main
git push -u origin main
```

## Notas para producción

- **SQLite es solo para desarrollo/MVP.** En producción usa PostgreSQL: cambia `datasource db` en `prisma/schema.prisma` a `postgresql` y actualiza `DATABASE_URL`.
- Genera un `NEXTAUTH_SECRET` seguro, por ejemplo con:
  ```bash
  openssl rand -base64 32
  ```
- En plataformas como Vercel, configura las variables de entorno en el dashboard y ejecuta `npx prisma migrate deploy` durante el build o en un paso manual.
- El script `postinstall` ya se encarga de correr `prisma generate` después de `npm install`.

## Scripts útiles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de producción
npm run lint     # Revisar estilo con ESLint
npm run seed     # Crear usuarios de prueba
npx prisma studio # Explorar la base de datos
```
