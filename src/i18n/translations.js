/**
 * Diccionario de traducciones de la interfaz (ES / EN).
 *
 * ¿Por qué separamos estos textos de la base de datos?
 * 1. Los textos FIJOS de la interfaz (menú, botones, etiquetas, filtros, pasos de
 *    encargo y estados) viven aquí en un diccionario local y cargan al instante.
 * 2. Los textos EDITABLES por Danilo (eslogan, biografía, nombres de categorías,
 *    títulos y técnicas de obras) vendrán de Supabase con sufijos `_es` y `_en`.
 *
 * Nota editorial: en español unificamos el trato formal de "usted" en todo el sitio
 * para reflejar la sobriedad y el respeto propios de un taller de arte.
 */

export const DEFAULT_LANGUAGE = 'es';

export const translations = {
  es: {
    brand: {
      name: 'Danilo Grajales',
      tagline: 'Taller de Arte',
    },
    nav: {
      home: 'Inicio',
      biography: 'Biografía',
      galleries: 'Galería de obras',
      commissions: 'Encargos',
      contact: 'Contacto',
      openMenu: 'Abrir menú de navegación',
      closeMenu: 'Cerrar menú de navegación',
      languageLabel: 'Cambiar idioma',
    },
    hero: {
      exploreCta: 'Explorar obras',
      commissionCta: 'Solicitar encargo',
      scrollHint: 'Descubrir',
    },
    biography: {
      eyebrow: 'El artista',
      title: 'Biografía',
      photoAlt: 'Retrato del artista Danilo Grajales',
      commissionCta: 'Consultar un encargo',
    },
    categories: {
      eyebrow: 'Colecciones',
      title: 'Galería de obras',
      subtitle: 'Explore las colecciones principales de pintura al óleo, carboncillo y retratos.',
      viewGallery: 'Ver galería',
      worksCount: (count) => (count === 1 ? '1 obra' : `${count} obras`),
    },
    gallery: {
      backToHome: 'Volver al inicio',
      emptyState: 'Aún no hay obras publicadas en esta categoría.',
      emptyFilterState: 'No hay obras que coincidan con este filtro.',
      resetFilter: 'Ver todas las obras',
      filterLabel: 'Filtrar obras de arte equino',
      inquireButton: 'Consultar',
      inquireWhatsAppButton: 'Consultar por WhatsApp',
      inspectArtworkLabel: (title) => `Ampliar obra: ${title}`,
      closeModalLabel: 'Cerrar visor de obra',
      techniqueLabel: 'Técnica',
      dimensionsLabel: 'Medidas',
      yearLabel: 'Año',
      statusLabel: 'Estado',
      notFoundTitle: 'Galería no encontrada',
      notFoundDescription: 'La categoría que busca no existe o fue movida.',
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
      // Mensaje prellenado en trato formal ("usted") con el título exacto de la obra
      whatsappMessage: (artworkTitle) =>
        `Hola Danilo, quisiera consultar por la obra "${artworkTitle}" que vi en su galería.`,
    },
    commissions: {
      eyebrow: 'Encargos',
      title: 'Encargue una obra a su medida',
      steps: [
        'Envíe por WhatsApp una foto de referencia y cuéntenos qué obra busca.',
        'Danilo le responde con medidas, plazo y el precio, que se acuerda en el chat.',
        'Con el acuerdo confirmado, inicia la obra y le mantiene al tanto del avance.',
      ],
      ctaButton: 'Escribir por WhatsApp',
      selectorLabel: 'Seleccione el tipo de obra',
      previewHeader: 'Vista previa del mensaje',
      previewContactName: 'Danilo Grajales',
      previewEditableNote: 'Puede editar el mensaje antes de enviarlo',
      categories: [
        { id: 'arte-equino', label: 'Arte equino' },
        { id: 'arte-religioso', label: 'Arte religioso' },
        { id: 'retratos', label: 'Retratos' },
        { id: 'otra-obra', label: 'Otra obra' },
      ],
      // Mensaje interactivo que cambia en vivo según la categoría seleccionada
      buildCategoryMessage: (categoryLabel) =>
        `Hola Danilo, quisiera consultar un encargo. Me interesa ${categoryLabel} y le envío una foto de referencia.`,
      // Mensaje general para botones rápidos de encargo (Hero, Biografía y Footer)
      whatsappMessage:
        'Hola Danilo, quisiera consultar por un encargo personalizado.',
    },
    contact: {
      eyebrow: 'Contacto',
      title: 'Contacto y redes',
      whatsappLabel: 'WhatsApp',
      emailLabel: 'Correo electrónico',
      instagramLabel: 'Instagram',
      rights: 'Todos los derechos reservados.',
    },
  },

  en: {
    brand: {
      name: 'Danilo Grajales',
      tagline: 'Art Studio',
    },
    nav: {
      home: 'Home',
      biography: 'Biography',
      galleries: 'Artwork Gallery',
      commissions: 'Commissions',
      contact: 'Contact',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      languageLabel: 'Switch language',
    },
    hero: {
      exploreCta: 'Explore works',
      commissionCta: 'Request a commission',
      scrollHint: 'Discover',
    },
    biography: {
      eyebrow: 'The artist',
      title: 'Biography',
      photoAlt: 'Portrait of artist Danilo Grajales',
      commissionCta: 'Inquire about a commission',
    },
    categories: {
      eyebrow: 'Collections',
      title: 'Artwork Gallery',
      subtitle: 'Explore the main collections of oil paintings, charcoal studies, and portraits.',
      viewGallery: 'View gallery',
      worksCount: (count) => (count === 1 ? '1 work' : `${count} works`),
    },
    gallery: {
      backToHome: 'Back to home',
      emptyState: 'There are no published artworks in this category yet.',
      emptyFilterState: 'No artworks match this filter.',
      resetFilter: 'Show all works',
      filterLabel: 'Filter equine artworks',
      inquireButton: 'Inquire',
      inquireWhatsAppButton: 'Inquire on WhatsApp',
      inspectArtworkLabel: (title) => `View larger artwork: ${title}`,
      closeModalLabel: 'Close artwork viewer',
      techniqueLabel: 'Technique',
      dimensionsLabel: 'Dimensions',
      yearLabel: 'Year',
      statusLabel: 'Status',
      notFoundTitle: 'Gallery not found',
      notFoundDescription: 'The category you are looking for does not exist or was moved.',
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
        `Hello Danilo, I would like to inquire about the artwork "${artworkTitle}" from your gallery.`,
    },
    commissions: {
      eyebrow: 'Commissions',
      title: 'Commission a custom artwork',
      steps: [
        'Send a reference photo on WhatsApp and tell us what artwork you have in mind.',
        'Danilo replies with dimensions, timeline, and pricing agreed directly in chat.',
        'Once confirmed, he begins the piece and keeps you updated on its progress.',
      ],
      ctaButton: 'Message on WhatsApp',
      selectorLabel: 'Select the type of artwork',
      previewHeader: 'Message preview',
      previewContactName: 'Danilo Grajales',
      previewEditableNote: 'You can edit the message before sending',
      categories: [
        { id: 'arte-equino', label: 'Equine art' },
        { id: 'arte-religioso', label: 'Religious art' },
        { id: 'retratos', label: 'Portraits' },
        { id: 'otra-obra', label: 'Another artwork' },
      ],
      buildCategoryMessage: (categoryLabel) =>
        `Hello Danilo, I would like to inquire about a commission. I am interested in ${categoryLabel} and I am sending a reference photo.`,
      whatsappMessage:
        'Hello Danilo, I would like to inquire about a custom commission.',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Contact & Social',
      whatsappLabel: 'WhatsApp',
      emailLabel: 'Email',
      instagramLabel: 'Instagram',
      rights: 'All rights reserved.',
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
 */
export function getLocalizedField(record, baseField, lang = DEFAULT_LANGUAGE) {
  if (!record) return '';
  const localizedValue = record[`${baseField}_${lang}`];
  if (localizedValue && localizedValue.trim() !== '') {
    return localizedValue;
  }
  return record[`${baseField}_es`] ?? '';
}
