import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { buildWhatsAppUrl, mockSiteSettings } from '../data/mockData';

/**
 * Pie de página compacto y sobrio (`#contacto`).
 *
 * Cierra las páginas públicas sobre fondo `carbon` con tipografía `marfil` y acentos
 * en `oro-viejo`, reuniendo WhatsApp, correo electrónico e Instagram desde `mockSiteSettings`.
 */
export default function Footer({
  lang = DEFAULT_LANGUAGE,
  siteSettings = mockSiteSettings,
}) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];
  const slogan = getLocalizedField(siteSettings, 'slogan', lang);
  const whatsappNumber = siteSettings.whatsapp_number || mockSiteSettings.whatsapp_number;
  const whatsappHref = buildWhatsAppUrl(t.commissions.whatsappMessage, whatsappNumber);
  const currentYear = new Date().getFullYear();

  const instagramHandle = siteSettings.instagram_url
    ? `@${siteSettings.instagram_url.replace(/\/+$/, '').split('/').pop()}`
    : '@danilograjales';

  return (
    <footer
      id="contacto"
      className="scroll-mt-20 border-t border-oro-viejo/30 bg-carbon text-marfil"
    >
      <div className="mx-auto max-w-6xl px-6 py-10 md:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
          {/* Identidad y eslogan */}
          <div className="md:col-span-6">
            <p className="font-serif text-2xl font-semibold tracking-wide text-marfil sm:text-3xl">
              {t.brand.name}
            </p>
            <p className="mt-1 font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] text-oro-viejo">
              {t.brand.tagline}
            </p>
            <p className="mt-3 max-w-md font-serif text-lg font-medium leading-relaxed text-marfil/80">
              “{slogan}”
            </p>
          </div>

          {/* Canales de contacto directo */}
          <div className="md:col-span-6 md:justify-self-end">
            <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] text-oro-viejo">
              {t.contact.title}
            </p>

            <ul className="mt-4 space-y-2.5 font-sans text-sm">
              <li className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                <span className="w-36 text-xs uppercase tracking-[0.16em] text-oro-viejo/90">
                  {t.contact.whatsappLabel}
                </span>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-marfil/90 underline decoration-oro-viejo/40 underline-offset-4 transition-colors hover:text-oro-viejo"
                >
                  +{whatsappNumber.slice(0, 2)} {whatsappNumber.slice(2)}
                </a>
              </li>

              {siteSettings.contact_email && (
                <li className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                  <span className="w-36 text-xs uppercase tracking-[0.16em] text-oro-viejo/90">
                    {t.contact.emailLabel}
                  </span>
                  <a
                    href={`mailto:${siteSettings.contact_email}`}
                    className="text-marfil/90 underline decoration-oro-viejo/40 underline-offset-4 transition-colors hover:text-oro-viejo"
                  >
                    {siteSettings.contact_email}
                  </a>
                </li>
              )}

              {siteSettings.instagram_url && (
                <li className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                  <span className="w-36 text-xs uppercase tracking-[0.16em] text-oro-viejo/90">
                    {t.contact.instagramLabel}
                  </span>
                  <a
                    href={siteSettings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-marfil/90 underline decoration-oro-viejo/40 underline-offset-4 transition-colors hover:text-oro-viejo"
                  >
                    {instagramHandle}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Cierre discreto */}
        <div className="mt-8 border-t border-oro-viejo/20 pt-5 text-center font-sans text-xs tracking-wide text-marfil/60 sm:text-left">
          © {currentYear} {t.brand.name}. {t.contact.rights}
        </div>
      </div>
    </footer>
  );
}
