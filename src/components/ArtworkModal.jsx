import { useEffect } from 'react';
import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { buildWhatsAppUrl } from '../data/mockData';

/**
 * Visor ampliado (lightbox) para inspeccionar una obra en detalle.
 *
 * ¿Por qué añadimos este visor sin instalar librerías externas?
 * Porque en un portafolio artístico los visitantes quieren apreciar pinceladas,
 * trazos de carboncillo y composición a mayor tamaño antes de escribir por WhatsApp.
 * Un modal nativo con tecla ESC, clic fuera y bloqueo de scroll del fondo mantiene
 * la experiencia ligera, rápida y fiel a la paleta "Tierra con acentos de oro".
 */
export default function ArtworkModal({
  artwork,
  lang = DEFAULT_LANGUAGE,
  whatsappNumber,
  onClose,
}) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

  // Escucha la tecla Escape y bloquea el scroll del fondo mientras el visor está abierto
  useEffect(() => {
    if (!artwork) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    // Guardamos el overflow previo para restaurarlo limpio al cerrar el modal
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [artwork, onClose]);

  if (!artwork) return null;

  const title = getLocalizedField(artwork, 'title', lang);
  const technique = getLocalizedField(artwork, 'technique', lang);
  const statusLabel = t.gallery.status[artwork.status] ?? artwork.status;
  const inquiryHref = buildWhatsAppUrl(t.gallery.whatsappMessage(title), whatsappNumber);

  return (
    /*
     * Telón de fondo oscuro en `bg-carbon/85` con `backdrop-blur-xs`.
     * Al hacer clic directamente sobre el telón (`onClick={onClose}`), se cierra el visor.
     */
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-carbon/85 p-4 backdrop-blur-xs sm:p-6"
    >
      {/*
        Contenedor del modal: `e.stopPropagation()` evita que los clics dentro de la
        ficha o la pintura se propaguen al telón y cierren el visor por accidente.
      */}
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-5xl grid-cols-1 overflow-y-auto rounded-sm border border-oro-viejo/40 bg-marfil shadow-2xl lg:grid-cols-12"
      >
        {/* Botón cerrar en la esquina superior derecha */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.gallery.closeModalLabel}
          className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-oro-viejo/50 bg-marfil/95 text-carbon transition-colors hover:border-ocre hover:text-ocre"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/*
          Zona de imagen ampliada (`object-contain` en lugar de `object-cover`):
          ¿Por qué `object-contain` aquí? Porque en las tarjetas usamos recorte 4:3 para
          uniformidad, pero en el visor ampliado el visitante debe poder ver la obra completa
          sin ningún recorte en los bordes.
        */}
        <div className="flex items-center justify-center bg-carbon p-4 sm:p-6 lg:col-span-8">
          <img
            src={artwork.image_url}
            alt={title}
            className="max-h-[65vh] w-auto max-w-full object-contain lg:max-h-[82vh]"
          />
        </div>

        {/* Columna derecha: ficha técnica completa y CTA directo a WhatsApp */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-4">
          <div>
            <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] text-sepia">
              {t.brand.name}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold leading-snug text-carbon">
              {title}
            </h2>
            <div className="mt-4 h-px w-12 bg-oro-viejo" aria-hidden="true" />

            {/* Ficha técnica estructurada con `<dl>` (lista de definiciones semántica) */}
            <dl className="mt-6 space-y-3.5 font-sans text-sm">
              <div>
                <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-sepia/80">
                  {t.gallery.techniqueLabel}
                </dt>
                <dd className="mt-0.5 text-carbon">{technique}</dd>
              </div>

              {artwork.dimensions && (
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-sepia/80">
                    {t.gallery.dimensionsLabel}
                  </dt>
                  <dd className="mt-0.5 text-carbon">{artwork.dimensions}</dd>
                </div>
              )}

              {artwork.year && (
                <div>
                  <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-sepia/80">
                    {t.gallery.yearLabel}
                  </dt>
                  <dd className="mt-0.5 text-carbon">{artwork.year}</dd>
                </div>
              )}

              <div>
                <dt className="text-[0.68rem] uppercase tracking-[0.18em] text-sepia/80">
                  {t.gallery.statusLabel}
                </dt>
                <dd className="mt-0.5 font-medium text-sepia">{statusLabel}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 border-t border-oro-viejo/30 pt-6">
            <a
              href={inquiryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-ocre px-6 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
            >
              <span>{t.gallery.inquireWhatsAppButton}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
