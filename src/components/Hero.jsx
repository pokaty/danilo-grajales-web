import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { buildWhatsAppUrl, mockSiteSettings } from '../data/mockData';

/**
 * Sección Hero (portada principal a pantalla completa).
 *
 * Composición editorial:
 * - La pintura ocupa el 100% de la pantalla (`min-h-screen`) detrás del Navbar transparente.
 * - El bloque de texto y botones descansa en la esquina inferior derecha (`items-end justify-end`),
 *   liberando el centro y el costado izquierdo para que el sujeto de la obra respire sin obstrucciones.
 */
export default function Hero({ lang = DEFAULT_LANGUAGE, siteSettings = mockSiteSettings }) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];
  const slogan = getLocalizedField(siteSettings, 'slogan', lang);
  const commissionHref = buildWhatsAppUrl(
    t.commissions.whatsappMessage,
    siteSettings.whatsapp_number
  );

  return (
    <section
      id="inicio"
      className="relative flex min-h-screen overflow-hidden bg-carbon"
    >
      {/* Imagen de portada con prioridad alta de carga y recorte proporcional */}
      <img
        src={siteSettings.hero_image_url}
        alt={slogan}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/*
        Overlay vertical base en `carbon` (#1C1A18):
        mantiene contraste arriba para el Navbar transparente y aclara el centro de la obra,
        oscureciendo suavemente la franja inferior.
      */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-carbon/65 via-carbon/25 to-carbon/80"
      />

      {/*
        Refuerzo diagonal desde la esquina inferior derecha (`bg-gradient-to-tl`):
        asegura alta legibilidad del eslogan y los botones en su nueva posición
        sin oscurecer el resto de la pintura.
      */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-tl from-carbon/70 via-carbon/25 to-transparent"
      />

      {/*
        Contenedor interno alineado al ancho amplio (`max-w-7xl mx-auto px-6 sm:px-10 lg:px-12`).
        `flex flex-col items-end justify-end text-right`: empuja todo el bloque hacia la
        esquina inferior derecha con aire inferior cómodo (`pb-16 lg:pb-20`) y `pt-28` para
        no chocar nunca con el Navbar fijo en pantallas bajas.
      */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col items-end justify-end px-6 pt-28 pb-16 text-right sm:px-10 lg:px-12 lg:pb-20">
        <span className="mb-5 block h-px w-14 bg-oro-viejo" aria-hidden="true" />

        <p className="font-sans text-xs font-medium uppercase tracking-[0.3em] text-oro-viejo sm:text-sm">
          {t.brand.name} · {t.brand.tagline}
        </p>

        {/*
          Eslogan alineado a la derecha con ancho controlado (`max-w-2xl`) y escala sobria
          (`text-2xl sm:text-3xl lg:text-4xl`) para acompañar la obra sin competir con ella.
        */}
        <h1 className="mt-4 max-w-2xl text-right text-balance font-serif text-2xl font-semibold leading-snug tracking-normal text-marfil sm:text-3xl lg:text-4xl">
          {slogan}
        </h1>

        {/* Botones de acción alineados a la derecha (`justify-end`), con wrap ordenado en móvil */}
        <div className="mt-8 flex w-full flex-wrap items-center justify-end gap-4">
          <a
            href="#categorias"
            className="inline-flex min-w-44 items-center justify-center rounded-sm bg-ocre px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
          >
            {t.hero.exploreCta}
          </a>

          <a
            href={commissionHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-44 items-center justify-center rounded-sm border border-oro-viejo/80 bg-carbon/35 px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil backdrop-blur-[2px] transition-colors hover:border-marfil hover:bg-marfil/10"
          >
            {t.hero.commissionCta}
          </a>
        </div>
      </div>

      {/*
        Indicador discreto de scroll visible en escritorio (`hidden md:flex`):
        se oculta en móvil para no superponerse con los botones situados abajo a la derecha.
      */}
      <a
        href="#biografia"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] text-marfil/75 transition-colors hover:text-oro-viejo md:flex"
      >
        <span>{t.hero.scrollHint}</span>
        <span className="block h-5 w-px bg-oro-viejo/80" aria-hidden="true" />
      </a>
    </section>
  );
}
