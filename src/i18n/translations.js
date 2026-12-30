/**
 * Diccionario de traducciones de la interfaz (ES / EN).
 *
 * ¿Por qué separamos estos textos de la base de datos?
 * Según las reglas del proyecto:
 * 1. Los textos FIJOS de la interfaz (menú, botones, etiquetas, filtros, estados)
 *    viven aquí en un diccionario local: no dependen de una consulta a Supabase y
 *    cargan al instante.
 * 2. Los textos EDITABLES por Danilo (eslogan, biografía, nombres de categorías,
 *    títulos y técnicas de obras) vendrán de la base de datos con sufijos `_es` y `_en`.
 */

export const DEFAULT_LANGUAGE = 'es';

export const translations = {
  es: {
    brand: {
      name: 'Danilo Grajales',
      tagline: 'Atelier de Arte',
    },
    nav: {
      home: 'Inicio',
      biography: 'Biografía',
      galleries: 'Galerías',
      commissions: 'Encargos',
      contact: 'Contacto',
      openMenu: 'Abrir menú de navegación',
      closeMenu: 'Cerrar menú de navegación',
      languageLabel: 'Cambiar idioma',
    },
    hero: {
      exploreCta: 'Explorar obras',
      commissionCta: 'Solicitar encargo',
    },
    biography: {
      eyebrow: 'El artista',
      title: 'Biografía',
      commissionCta: 'Consultar un encargo',
    },
    categories: {
      eyebrow: 'Colecciones',
      title: 'Galerías de obras',
      viewGallery: 'Ver galería',
    },
    gallery: {
      backToHome: 'Volver al inicio',
      emptyState: 'Aún no hay obras publicadas en esta categoría.',
      inquireButton: 'Consultar',
      filters: {
        all: 'Todas',
        oil: 'Óleo',
        charcoal: 'Carboncillo',
        available: 'Disponibles',
      },
      // Etiquetas visibles para el campo `status` de la tabla `artworks`
      status: {
        disponible: 'Disponible',
        por_encargo: 'Por encargo',
        vendida: 'Vendida',
      },
      // Plantilla del mensaje prellenado que se envía al WhatsApp de Danilo
      whatsappMessage: (artworkTitle) =>
        `Hola Danilo, me gustaría consultar por la obra "${artworkTitle}" que vi en tu portafolio.`,
    },
    commissions: {
      eyebrow: 'Obras a medida',
      title: 'Encargos',
      description:
        'Cada retrato y cada caballo guarda una historia irrepetible. Escríbenos por WhatsApp para conversar sobre formato, técnica y tiempos de entrega.',
      ctaButton: 'Escribir por WhatsApp',
      whatsappMessage:
        'Hola Danilo, me gustaría consultar por un encargo personalizado.',
    },
    contact: {
      eyebrow: 'Conversemos',
      title: 'Contacto y redes',
      whatsappLabel: 'WhatsApp',
      emailLabel: 'Correo electrónico',
      instagramLabel: 'Instagram',
    },
    phasePreview: {
      badge: 'Fase 1 · Base del sitio público',
      heading: 'Base visual, tipografía y selector de idioma listos',
      description:
        'Esta vista temporal te permite verificar la barra de navegación, el cambio de idioma ES / EN, las fuentes Cormorant Garamond e Inter y la paleta "Tierra con acentos de oro" antes de construir el Hero y las galerías.',
      activeLanguageLabel: 'Idioma activo',
      paletteLabel: 'Tokens de la paleta',
    },
  },

  en: {
    brand: {
      name: 'Danilo Grajales',
      tagline: 'Art Atelier',
    },
    nav: {
      home: 'Home',
      biography: 'Biography',
      galleries: 'Galleries',
      commissions: 'Commissions',
      contact: 'Contact',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      languageLabel: 'Switch language',
    },
    hero: {
      exploreCta: 'Explore works',
      commissionCta: 'Request a commission',
    },
    biography: {
      eyebrow: 'The artist',
      title: 'Biography',
      commissionCta: 'Inquire about a commission',
    },
    categories: {
      eyebrow: 'Collections',
      title: 'Artwork Galleries',
      viewGallery: 'View gallery',
    },
    gallery: {
      backToHome: 'Back to home',
      emptyState: 'There are no published artworks in this category yet.',
      inquireButton: 'Inquire',
      filters: {
        all: 'All',
        oil: 'Oil',
        charcoal: 'Charcoal',
        available: 'Available',
      },
      // Etiquetas en inglés para los valores exactos que guarda Supabase en `artworks.status`
      status: {
        disponible: 'Available',
        por_encargo: 'By commission',
        vendida: 'Sold',
      },
      whatsappMessage: (artworkTitle) =>
        `Hello Danilo, I would like to inquire about the artwork "${artworkTitle}" from your portfolio.`,
    },
    commissions: {
      eyebrow: 'Bespoke pieces',
      title: 'Commissions',
      description:
        'Every portrait and every horse holds a unique story. Message us on WhatsApp to discuss format, technique, and delivery times.',
      ctaButton: 'Message on WhatsApp',
      whatsappMessage:
        'Hello Danilo, I would like to inquire about a custom commission.',
    },
    contact: {
      eyebrow: 'Get in touch',
      title: 'Contact & Social',
      whatsappLabel: 'WhatsApp',
      emailLabel: 'Email',
      instagramLabel: 'Instagram',
    },
    phasePreview: {
      badge: 'Phase 1 · Public site foundation',
      heading: 'Visual foundation, typography, and language toggle ready',
      description:
        'This temporary view lets you verify the navigation bar, ES / EN language switching, Cormorant Garamond & Inter fonts, and the "Earth with Gold Accents" palette before building the Hero and galleries.',
      activeLanguageLabel: 'Active language',
      paletteLabel: 'Palette tokens',
    },
  },
};

/**
 * Helper para leer campos bilingües provenientes de la base de datos (o mockData).
 *
 * ¿Por qué existe esta función?
 * En Supabase (docs/02-schema-supabase.sql), columnas como `title_en` o `technique_en`
 * pueden quedar vacías si Danilo aún no tradujo una obra nueva. Esta función intenta
 * devolver el campo en el idioma activo y, si está vacío, cae automáticamente a `_es`
 * para que nunca se muestre un texto en blanco en la pantalla.
 *
 * Ejemplo: getLocalizedField(artwork, 'title', 'en') -> artwork.title_en || artwork.title_es
 */
export function getLocalizedField(record, baseField, lang = DEFAULT_LANGUAGE) {
  if (!record) return '';
  const localizedValue = record[`${baseField}_${lang}`];
  if (localizedValue && localizedValue.trim() !== '') {
    return localizedValue;
  }
  return record[`${baseField}_es`] ?? '';
}
