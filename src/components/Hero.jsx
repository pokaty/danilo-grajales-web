import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { buildWhatsAppUrl, mockSiteSettings } from '../data/mockData';

/**
 * Sección Hero (portada principal a pantalla completa).
 *
 * ¿Por qué ahora usa `min-h-screen` en vez de restar la altura del Navbar?
 * Porque el Navbar pasó a ser `fixed top-0` transparente en la parte superior del inicio:
 * así la pintura cubre el 100% real de la pantalla desde el borde superior y el menú se
 * integra sobre la obra sin una franja que corte la composición.
 */
export default function Hero({ lang = DEFAULT_LANGUAGE }) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];
  const slogan = getLocalizedField(mockSiteSettings, 'slogan', lang);
  const commissionHref = buildWhatsAppUrl(t.commissions.whatsappMessage);

  return (
    <section
      id="inicio"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-carbon"
    >
      {/* Imagen de portada con prioridad alta de carga y recorte proporcional */}
      <img
        src={mockSiteSettings.hero_image_url}
        alt={slogan}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/*
        Overlay degradado en `carbon` (#1C1A18):
        la zona superior (`from-carbon/70`) asegura que el Navbar transparente en color
        `marfil` siempre se lea con claridad, mientras el centro suaviza el velo para dejar
        respirar la pintura de fondo.
      */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-carbon/70 via-carbon/45 to-carbon/75"
      />

      {/*
        Contenido editorial centrado.
        `pt-28 pb-24`: deja espacio superior extra para que, en pantallas bajas o móviles,
        el contenido nunca se superponga con el Navbar fijo.
      */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 pt-28 pb-24 text-center">
        <span className="mb-6 block h-px w-14 bg-oro-viejo" aria-hidden="true" />

        <p className="font-sans text-xs font-medium uppercase tracking-[0.3em] text-oro-viejo sm:text-sm">
          {t.brand.name} · {t.brand.tagline}
        </p>

        {/*
          Tamaño más contenido (`text-3xl sm:text-4xl lg:text-5xl max-w-3xl leading-snug`)
          para que el eslogan sea elegante y sutil, dejando que la pintura de fondo sea la
          verdadera protagonista de la portada.

          className="mt-5 max-w-3xl text-balance font-serif text-3xl font-semibold leading-snug tracking-wide text-marfil sm:text-4xl lg:text-5xl"
        */}
        <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl max-w-2xl leading-relaxed text-marfil">
          “{slogan}”
        </h1>

        {/* Botones de acción principales */}
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <a
            href="#categorias"
            className="inline-flex min-w-48 items-center justify-center rounded-sm bg-ocre px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
          >
            {t.hero.exploreCta}
          </a>

          <a
            href={commissionHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-48 items-center justify-center rounded-sm border border-oro-viejo/80 bg-carbon/30 px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil backdrop-blur-[2px] transition-colors hover:border-marfil hover:bg-marfil/10"
          >
            {t.hero.commissionCta}
          </a>
        </div>
      </div>

      {/* Indicador discreto de scroll hacia la biografía */}
      <a
        href="#biografia"
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] text-marfil/80 transition-colors hover:text-oro-viejo"
      >
        <span>{t.hero.scrollHint}</span>
        <span className="block h-6 w-px bg-oro-viejo/80" aria-hidden="true" />
      </a>
    </section>
  );
}
