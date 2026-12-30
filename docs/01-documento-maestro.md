# Documento maestro: sitio web de Danilo Grajales

29 dic 2026 · @Pokaty

## Resumen

Sitio web tipo portafolio para el artista Danilo Grajales. Muestra su obra de arte equino (con carboncillo), arte religioso y retratos, además de otras obras que se agreguen, y recibe encargos y consultas por WhatsApp. No vende en línea.

El sitio debe poder actualizarse desde un panel de administrador, sin conocimientos técnicos.

## Stack técnico

- **Frontend:** React + Vite + JavaScript (ES6+) + React Router DOM
- **Estilos:** Tailwind CSS
- **Backend, base de datos, autenticación y fotos:** Supabase (PostgreSQL + Auth + Storage bucket `artworks`)
- **Despliegue / Hosting:** Vercel (conectado al repositorio de GitHub)
- **Mantenimiento gratuito:** GitHub Actions (`.github/workflows/keep-supabase-alive.yml`) haciendo ping cada 3 días a Supabase para evitar que el plan gratuito se pause.

## Estructura de la página

1. **Inicio (hero):** foto de fondo a pantalla completa, el eslogan “Que su caballo nunca muera, que viva en una obra de arte” y selector ES / EN.
2. **Biografía breve:** foto de Danilo, pocas líneas y acceso a encargos.
3. **Categorías:** cuatro tarjetas que abren su galería: Arte equino (que incluye el carboncillo), Arte religioso, Retratos y Más obras, para las que se agreguen después.
4. **Galería de obras:** imagen, título, técnica, medidas, año y estado. Sin precios; cada obra tiene el botón “Consultar”.
5. **Encargos:** texto breve y botón directo a WhatsApp (`+57 3113070624`).
6. **Contacto y redes:** WhatsApp (`+57 3113070624`), correo e Instagram.

## Galerías de obras

Cada categoría tiene una galería con el mismo formato. Cada obra muestra su foto, título, técnica, medidas, año y estado.

- **Categorías:** Arte equino (incluye el carboncillo), Arte religioso, Retratos y Más obras. Las categorías nuevas usan la misma plantilla.
- **Estados y visibilidad:** en la base de datos se separan `status` (`disponible`, `por_encargo`, `vendida`) e `is_visible` (`true` / `false`). Cuando una obra se venda, Danilo puede marcarla como vendida y decidir si la oculta o la deja visible como historial sin borrarla.
- **Botón Consultar:** abre WhatsApp (`https://wa.me/573113070624?text=...`) con un mensaje prellenado que incluye el título de la obra.
- **Filtros en arte equino:** Todas, Óleo, Carboncillo y Disponibles.
- **Orden:** las obras más recientes primero.
- **Fotos:** se cargan desde el panel de administrador, con proporción `4:3` (`aspect-[4/3]` y `object-cover`).
- **Celular:** las obras pasan a una sola columna.

## Paleta de estilos: Tierra con acentos de oro

Paleta final seleccionada para unir lo equino y lo sacro:

| Token | Nombre | Hex | Uso |
| --- | --- | --- | --- |
| `marfil` | Marfil | `#F4EFE6` | Fondo principal de páginas |
| `carbon` | Carbón | `#1C1A18` | Texto principal |
| `ocre` | Ocre | `#B07A3A` | Botones principales, enlaces activos y CTA |
| `oro-viejo` | Oro viejo | `#C8A45C` | Detalles, bordes finos y acentos suaves |
| `sepia` | Sepia | `#6B4F3A` | Subtítulos, metadatos de obras y texto secundario |
| `azul-profundo` | Azul profundo | `#22347A` | Acentos sacros sutiles y detalles de arte religioso |

**Tipografía (Google Fonts):**
- Títulos (`font-serif`): **Cormorant Garamond** (pesos 500, 600, 700)
- Textos y UI (`font-sans`): **Inter** (pesos 300, 400, 500, 600)

## Panel de administrador

Danilo podrá cargar y cambiar sin ayuda desde `/admin`:

- Eslogan, biografía y foto de inicio, en español e inglés.
- Nombres y orden de las categorías.
- Obras: imagen, título, técnica, medidas, año, estado y visibilidad.
- Datos de contacto y enlaces a redes.
- **Lista de encargos:** Danilo registra manualmente los encargos que le llegan por WhatsApp y actualiza su estado (`nuevo`, `en_proceso`, `terminado`).

El panel tendrá inicio de sesión propio (`/admin/login`) protegido con Supabase Auth y políticas RLS.

## Idiomas, encargos y venta

- **Idiomas:** el sitio abre en español (`es`). Un botón en la esquina cambia a inglés (`en`).
- **Encargos:** se reciben por WhatsApp (`+57 3113070624`) y se registran manualmente en el panel. No se muestran precios.
- **Venta:** no hay pagos en línea.

## Fases del proyecto

1. **Definición y base:** paleta, documento maestro, `GEMINI.md`, esquema SQL y repositorio en GitHub.
2. **Base del sitio público:** configuración de Vite + React + Tailwind + colores + `Navbar` con selector ES/EN usando datos de ejemplo (`mockData.js`).
3. **Sitio público completo:** Hero, Biografía, Categorías, Galerías con filtros y botón a WhatsApp, Contacto.
4. **Conexión a Supabase y Panel de administrador:** login, CRUD de obras/categorías/textos y registro manual de encargos.
5. **Carga de contenido:** fotos de obras y revisión de textos en ambos idiomas.
6. **Publicación:** dominio, correo, pruebas en celular, despliegue en Vercel y activación de `keep-supabase-alive.yml`.

## Pendientes

- [ ] Adquirir el dominio (por definir).
- [ ] Danilo entrega las fotos de sus obras para la carga inicial.
- [x] Confirmar correo de contacto e Instagram de Danilo.
- [ ] Crear el proyecto en Supabase y ejecutar `docs/02-schema-supabase.sql`.
- [ ] Configurar los *secrets* `SUPABASE_URL` y `SUPABASE_ANON_KEY` en GitHub.
```[cite: 1, 2]

---

