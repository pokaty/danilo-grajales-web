# Reglas del Proyecto — Portafolio Danilo Grajales

## Rol y modo de trabajo (MUY IMPORTANTE)
El desarrollador (Emmanuel / @pokaty) está aprendiendo. Por lo tanto:
1. **Comenta el código en español**, explicando siempre el **porqué** de la lógica, las clases importantes de Tailwind y las consultas a Supabase (no comentarios obvios como `// declara variable`).
2. **Trabaja por fases pequeñas.** No generes todo el proyecto en una sola respuesta; espera confirmación antes de pasar a la siguiente fase.
3. **Al terminar cada archivo o cambio**, incluye un breve resumen de 3 puntos: *Qué se creó*, *Por qué se hizo así* y *Qué revisar en el navegador*.

## Stack Tecnológico
- Frontend: React + Vite + JavaScript (ES6+)
- Estilos: Tailwind CSS v3/v4 con tokens personalizados de color y tipografía
- Rutas: React Router DOM (`/`, `/galeria/:slug`, `/admin/login`, `/admin`)
- Backend: Supabase (PostgreSQL, Auth email/password, Storage bucket `artworks`)
- Despliegue: Vercel

## Sistema de Diseño (Paleta "Tierra con acentos de oro")
Usar únicamente estos colores definidos como variables/tokens:
- `marfil`: `#F4EFE6` (fondo principal de páginas)
- `carbon`: `#1C1A18` (texto principal)
- `ocre`: `#B07A3A` (botones principales, enlaces activos, CTA)
- `oro-viejo`: `#C8A45C` (detalles, bordes finos, acentos suaves)
- `sepia`: `#6B4F3A` (subtítulos, metadatos de obras, texto secundario)
- `azul-profundo`: `#22347A` (acentos sacros sutiles, detalles de arte religioso)

## Tipografía (Google Fonts)
- Títulos (`font-serif`): `Cormorant Garamond` (pesos 500, 600, 700)
- Textos y UI (`font-sans`): `Inter` (pesos 300, 400, 500, 600)

## Reglas de Negocio
- **Idiomas:** Español por defecto (`es`) con cambio a Inglés (`en`). Textos fijos de la UI en un diccionario local; textos editables por Danilo desde DB con sufijos `_es` y `_en`.
- **WhatsApp de contacto:** `+573113070624` (sin espacios ni guiones en el enlace `https://wa.me/573113070624?text=...`).
- **Sin precios ni pagos en línea:** Cada obra tiene el botón "Consultar" que abre WhatsApp con un mensaje prellenado con el título de la obra.
- **Estados de obra:** Separar `status` (`disponible`, `por_encargo`, `vendida`) de `is_visible` (booleano). Si se vende, Danilo decide si la oculta (`is_visible = false`) o la deja visible como vendida.
- **Encargos:** Danilo los registra manualmente en el panel cuando recibe el mensaje por WhatsApp.
- **Proporción de fotos:** `aspect-[4/3]` con `object-cover` en las galerías.