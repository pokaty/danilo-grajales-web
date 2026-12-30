/**
 * Datos de ejemplo (mockData) para construir y probar el sitio público antes de
 * conectar Supabase.
 *
 * ¿Por qué respetamos exactamente los mismos nombres de campos que
 * `docs/02-schema-supabase.sql` (`snake_case`, sufijos `_es` y `_en`, `status`,
 * `is_visible`, `sort_order`, etc.)?
 * Porque cuando conectemos Supabase en una fase posterior, los componentes de React
 * ya esperarán la estructura real de la base de datos y no habrá que reescribirlos.
 */

// 1. Tabla `site_settings` (fila única id = 1)
export const mockSiteSettings = {
  id: 1,
  // Las rutas que empiezan con `/demo/...` leen directamente desde `public/demo/`
  hero_image_url: '/demo/hero.jpg',
  slogan_es: 'Que tu caballo nunca muera, que viva en una obra de arte',
  slogan_en: 'May your horse never die, may it live on in a work of art',
  bio_es:
    'Danilo Grajales es un artista colombiano dedicado a inmortalizar la nobleza del caballo, la devoción del arte sacro y la expresión íntima del retrato. Trabaja principalmente al óleo sobre lienzo y al carboncillo, creando piezas únicas bajo encargo.',
  bio_en:
    'Danilo Grajales is a Colombian artist dedicated to immortalizing the nobility of horses, the devotion of sacred art, and the intimate expression of portraiture. Working primarily in oil on canvas and charcoal, he creates one-of-a-kind commissioned pieces.',
  // Imagen temporal mientras se sube la foto oficial de Danilo en el panel admin
  bio_image_url: '/demo/retrato-01.jpg',
  // Formato sin espacios ni símbolo `+` para armar enlaces `https://wa.me/573113070624?text=...`
  whatsapp_number: '573113070624',
  contact_email: 'contacto@danilograjales.com',
  instagram_url: 'https://www.instagram.com/danilograjales',
  updated_at: '2026-12-30T00:00:00Z',
};

// 2. Tabla `categories` (ordenada por `sort_order`, igual que en el SQL inicial)
export const mockCategories = [
  {
    id: 'cat-arte-equino',
    slug: 'arte-equino',
    name_es: 'Arte equino',
    name_en: 'Equine art',
    cover_image_url: '/demo/hero.jpg',
    sort_order: 1,
    created_at: '2026-12-29T10:00:00Z',
  },
  {
    id: 'cat-arte-religioso',
    slug: 'arte-religioso',
    name_es: 'Arte religioso',
    name_en: 'Religious art',
    cover_image_url: '/demo/religioso-01.jpg',
    sort_order: 2,
    created_at: '2026-12-29T10:01:00Z',
  },
  {
    id: 'cat-retratos',
    slug: 'retratos',
    name_es: 'Retratos',
    name_en: 'Portraits',
    cover_image_url: '/demo/retrato-01.jpg',
    sort_order: 3,
    created_at: '2026-12-29T10:02:00Z',
  },
  {
    id: 'cat-mas-obras',
    slug: 'mas-obras',
    name_es: 'Más obras',
    name_en: 'More works',
    cover_image_url: '/demo/mas-01.jpg',
    sort_order: 4,
    created_at: '2026-12-29T10:03:00Z',
  },
];

// 3. Tabla `artworks`
// Regla de negocio clave: `status` ('disponible' | 'por_encargo' | 'vendida')
// está separado de `is_visible` (true | false). Así Danilo puede dejar una obra
// vendida como historial visible, u ocultarla del público sin borrarla.
export const mockArtworks = [
  {
    id: 'art-001',
    category_id: 'cat-arte-equino',
    title_es: 'Nobleza en paso fino',
    title_en: 'Nobility in Paso Fino',
    technique_es: 'Óleo sobre lienzo',
    technique_en: 'Oil on canvas',
    dimensions: '80 x 100 cm',
    year: 2026,
    status: 'disponible',
    is_visible: true,
    image_url: '/demo/hero.jpg',
    created_at: '2026-12-29T18:00:00Z',
  },
  {
    id: 'art-002',
    category_id: 'cat-arte-equino',
    title_es: 'Estudio equino al carboncillo',
    title_en: 'Equine Charcoal Study',
    technique_es: 'Carboncillo sobre papel',
    technique_en: 'Charcoal on paper',
    dimensions: '50 x 70 cm',
    year: 2026,
    status: 'por_encargo',
    is_visible: true,
    // TODO: Reemplazar por '/demo/carboncillo-01.jpg' cuando se agregue la foto de muestra
    // en `public/demo/`. Reutilizamos '/demo/hero.jpg' temporalmente para evitar imágenes rotas.
    image_url: '/demo/hero.jpg',
    created_at: '2026-12-28T16:00:00Z',
  },
  {
    id: 'art-003',
    category_id: 'cat-arte-religioso',
    title_es: 'Luz de devoción',
    title_en: 'Light of Devotion',
    technique_es: 'Óleo sobre lienzo',
    technique_en: 'Oil on canvas',
    dimensions: '70 x 90 cm',
    year: 2025,
    status: 'disponible',
    is_visible: true,
    image_url: '/demo/religioso-01.jpg',
    created_at: '2026-12-20T14:00:00Z',
  },
  {
    id: 'art-004',
    category_id: 'cat-retratos',
    title_es: 'Retrato en calma',
    title_en: 'Portrait in Stillness',
    technique_es: 'Óleo sobre lienzo',
    technique_en: 'Oil on canvas',
    dimensions: '60 x 80 cm',
    year: 2025,
    status: 'por_encargo',
    is_visible: true,
    image_url: '/demo/retrato-01.jpg',
    created_at: '2026-12-15T12:00:00Z',
  },
  {
    id: 'art-005',
    category_id: 'cat-mas-obras',
    title_es: 'Tierra y silencio',
    title_en: 'Earth and Silence',
    technique_es: 'Óleo sobre lienzo',
    technique_en: 'Oil on canvas',
    dimensions: '60 x 75 cm',
    year: 2025,
    // Ejemplo de obra vendida que Danilo decide mantener visible como parte de su historial
    status: 'vendida',
    is_visible: true,
    image_url: '/demo/mas-01.jpg',
    created_at: '2026-12-10T11:00:00Z',
  },
  {
    id: 'art-006',
    category_id: 'cat-arte-equino',
    title_es: 'Galope al alba (colección privada)',
    title_en: 'Gallop at Dawn (Private Collection)',
    technique_es: 'Óleo sobre lienzo',
    technique_en: 'Oil on canvas',
    dimensions: '90 x 120 cm',
    year: 2024,
    // Ejemplo de obra vendida y OCULTA (`is_visible: false`): no debe mostrarse en
    // el sitio público, replicando el filtro RLS `is_visible = true` de Supabase.
    status: 'vendida',
    is_visible: false,
    image_url: '/demo/hero.jpg',
    created_at: '2026-11-05T09:00:00Z',
  },
];

/**
 * Helper reutilizable para construir el enlace oficial de WhatsApp.
 *
 * ¿Por qué usamos `encodeURIComponent`?
 * Porque el mensaje lleva espacios, tildes y comillas; codificarlo garantiza que
 * el enlace funcione correctamente tanto en WhatsApp Web como en celulares iOS/Android.
 */
export function buildWhatsAppUrl(message, phone = mockSiteSettings.whatsapp_number) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
