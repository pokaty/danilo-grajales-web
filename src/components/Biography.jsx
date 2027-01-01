import Reveal from './Reveal';
import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { buildWhatsAppUrl, mockSiteSettings } from '../data/mockData';

/**
 * Sección de Biografía breve del artista.
 *
 * Muestra la foto de Danilo (`/demo/biografia.jpg`), un texto conciso en ES/EN proveniente
 * de `mockSiteSettings` y un acceso directo a encargos por WhatsApp.
 */
export default function Biography({
  lang = DEFAULT_LANGUAGE,
  siteSettings = mockSiteSettings,
}) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];
  const bioText = getLocalizedField(siteSettings, 'bio', lang);
  const commissionHref = buildWhatsAppUrl(
    t.commissions.whatsappMessage,
    siteSettings.whatsapp_number
  );

  return (
    /*
     * scroll-mt-20: margen superior invisible para que, al saltar a `#biografia`,
     * el Navbar fijo no tape el encabezado de la sección.
     * py-14 md:py-16: ritmo vertical contenido para mantener la continuidad entre
     * el Hero, la Biografía y la Galería de obras sin dejar huecos excesivos.
     */
    <section
      id="biografia"
      className="scroll-mt-20 border-b border-oro-viejo/25 bg-marfil py-14 md:py-16"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 md:grid-cols-12 md:gap-14">
        {/* Columna de imagen envuelta en <Reveal> para entrar suavemente al bajar */}
        <Reveal className="md:col-span-5">
          <div className="overflow-hidden rounded-sm border border-oro-viejo/40 bg-marfil p-2">
            {/*
              aspect-[4/3] + object-cover + object-top:
              mantiene proporción uniforme y ancla el recorte arriba para no cortar el rostro.
            */}
            <div className="aspect-[4/3] w-full overflow-hidden bg-carbon/5">
              <img
                src={siteSettings.bio_image_url}
                alt={t.biography.photoAlt}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </Reveal>

        {/* Columna de texto con un ligero retraso (`delay={120}`) para una entrada escalonada */}
        <Reveal delay={120} className="md:col-span-7">
          <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-sepia">
            {t.biography.eyebrow}
          </p>

          <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-carbon sm:text-5xl">
            {t.biography.title}
          </h2>

          {/* Filete fino en `oro-viejo` que separa el encabezado del cuerpo de texto */}
          <div className="mt-5 h-px w-16 bg-oro-viejo" aria-hidden="true" />

          <p className="mt-6 font-sans text-base font-light leading-relaxed text-carbon/90 sm:text-lg sm:leading-8">
            {bioText}
          </p>

          {/* Acceso directo a encargos por WhatsApp con mensaje prellenado */}
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <a
              href={commissionHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm bg-ocre px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
            >
              <span>{t.biography.commissionCta}</span>
              <span aria-hidden="true">→</span>
            </a>

            <a
              href="#categorias"
              className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-sepia underline decoration-oro-viejo/60 underline-offset-8 transition-colors hover:text-ocre"
            >
              {t.categories.title}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
