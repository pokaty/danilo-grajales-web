import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { buildWhatsAppUrl } from '../data/mockData';

/**
 * Estilos tipográficos sobrios para el estado de la obra (`disponible`, `por_encargo`, `vendida`).
 * Usamos exclusivamente tokens de la paleta "Tierra con acentos de oro" para que la ficha
 * acompañe la obra con discreción editorial.
 */
const STATUS_STYLES = {
  disponible: 'border-ocre/40 bg-ocre/10 text-ocre',
  por_encargo: 'border-oro-viejo/55 bg-oro-viejo/15 text-sepia',
  vendida: 'border-carbon/20 bg-carbon/5 text-carbon/70',
};

/**
 * Tarjeta editorial individual para cada obra en la galería.
 *
 * Decisiones clave:
 * - Contenedor uniforme (`aspect-[4/3]`) con fondo suave `bg-oro-viejo/10` y `object-contain`
 *   para mostrar pinturas horizontales, verticales o cuadradas completas sin recortar bordes.
 * - Al hacer clic en la imagen se dispara `onSelect(artwork)` para inspeccionarla en grande
 *   dentro de `ArtworkModal`.
 * - Sin precios: cada obra ofrece un botón "Consultar" directo a WhatsApp con trato formal.
 */
export default function ArtworkCard({
  artwork,
  lang = DEFAULT_LANGUAGE,
  isSacredArt = false,
  whatsappNumber,
  onSelect,
}) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

  const title = getLocalizedField(artwork, 'title', lang);
  const technique = getLocalizedField(artwork, 'technique', lang);
  const statusLabel = t.gallery.status[artwork.status] ?? artwork.status;
  const statusStyle = STATUS_STYLES[artwork.status] ?? STATUS_STYLES.disponible;
  const inquiryHref = buildWhatsAppUrl(t.gallery.whatsappMessage(title), whatsappNumber);

  // Unimos medidas y año en una sola línea sobria solo con los campos disponibles
  const metaDetails = [artwork.dimensions, artwork.year].filter(Boolean).join(' · ');

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-sm border border-oro-viejo/35 border-b-2 bg-marfil transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
        isSacredArt ? 'hover:border-b-azul-profundo' : 'hover:border-b-ocre'
      }`}
    >
      {/*
        Contenedor uniforme (`aspect-[4/3]`) con relleno y fondo cálido suave (`bg-oro-viejo/10`)
        actuando como paspartú de galería: mantiene todas las tarjetas alineadas en la cuadrícula
        mientras `object-contain` respeta los bordes reales de obras verticales, cuadradas y horizontales.
        Usamos <button> semántico para que sea accesible desde teclado (Tab + Enter).
      */}
      <button
        type="button"
        onClick={() => onSelect?.(artwork)}
        aria-label={t.gallery.inspectArtworkLabel(title)}
        className="flex aspect-[4/3] w-full cursor-zoom-in items-center justify-center overflow-hidden bg-oro-viejo/10 p-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-ocre"
      >
        <img
          src={artwork.image_url}
          alt={title}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </button>

      {/* Ficha tipográfica sobria debajo de la pintura */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold leading-snug text-carbon">
              {title}
            </h2>
            <span
              className={`mt-1 shrink-0 rounded-sm border px-2 py-0.5 font-sans text-[0.62rem] font-medium uppercase tracking-[0.16em] ${statusStyle}`}
            >
              {statusLabel}
            </span>
          </div>

          <p className="mt-2 font-sans text-sm font-normal text-sepia">{technique}</p>
          {metaDetails && (
            <p className="mt-1 font-sans text-xs tracking-wide text-sepia/80">{metaDetails}</p>
          )}
        </div>

        {/* Botón "Consultar" directo a WhatsApp con el título de la obra prellenado */}
        <div className="mt-5 border-t border-oro-viejo/25 pt-4">
          <a
            href={inquiryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-ocre px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
          >
            <span>{t.gallery.inquireButton}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </article>
  );
}
