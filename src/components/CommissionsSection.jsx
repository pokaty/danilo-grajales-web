import { useState } from 'react';
import Reveal from './Reveal';
import { DEFAULT_LANGUAGE, translations } from '../i18n/translations';
import { buildWhatsAppUrl, mockSiteSettings } from '../data/mockData';

/**
 * Sección interactiva de Encargos (`#encargos`).
 *
 * ¿Por qué incluimos selectores de categoría + vista previa de chat sin guardar datos
 * en un formulario tradicional?
 * Según las reglas de negocio, los encargos se acuerdan por WhatsApp (sin precios fijos
 * ni pagos en línea) y Danilo los registra luego en su panel. Esta vista previa reduce la
 * fricción del visitante: le muestra exactamente el mensaje que se enviará antes de abrir
 * WhatsApp y le da confianza al aclararle que puede editarlo.
 */
export default function CommissionsSection({
  lang = DEFAULT_LANGUAGE,
  siteSettings = mockSiteSettings,
}) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

  // Guardamos el `id` de la categoría seleccionada (no el texto) para que al cambiar entre
  // ES y EN la selección siga activa y el mensaje se traduzca automáticamente.
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    t.commissions.categories[0].id
  );

  const selectedCategory =
    t.commissions.categories.find((item) => item.id === selectedCategoryId) ??
    t.commissions.categories[0];

  // Mensaje dinámico sincronizado entre la vista previa tipo chat y el enlace de WhatsApp
  const previewMessage = t.commissions.buildCategoryMessage(selectedCategory.label);
  const whatsappNumber = siteSettings.whatsapp_number || mockSiteSettings.whatsapp_number;
  const whatsappHref = buildWhatsAppUrl(previewMessage, whatsappNumber);

  return (
    /*
     * scroll-mt-20: deja espacio para el Navbar fijo al navegar a `/#encargos`.
     * py-14 md:py-16: mantiene el mismo ritmo compacto y equilibrado de Biografía y Categorías.
     */
    <section
      id="encargos"
      className="scroll-mt-20 border-t border-oro-viejo/25 bg-marfil py-14 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Columna izquierda: proceso claro en 3 pasos + botón principal a WhatsApp */}
            <div className="lg:col-span-6">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-sepia">
                {t.commissions.eyebrow}
              </p>

              <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-carbon sm:text-5xl">
                {t.commissions.title}
              </h2>

              <div className="mt-4 h-px w-16 bg-oro-viejo" aria-hidden="true" />

              {/* Lista ordenada de los 3 pasos con numeración destacada en ocre / oro-viejo */}
              <ol className="mt-7 space-y-5">
                {t.commissions.steps.map((stepText, index) => (
                  <li key={stepText} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-oro-viejo font-sans text-sm font-medium leading-none text-ocre">
                    {index + 1}
                  </span>
                    <p className="pt-0.5 font-sans text-sm font-light leading-relaxed text-carbon/90 sm:text-base">
                      {stepText}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="mt-8">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-ocre px-7 py-3.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
                >
                  <span>{t.commissions.ctaButton}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>

            {/* Columna derecha: selector de categoría + vista previa de mensaje tipo chat */}
            <div className="lg:col-span-6">
              <div className="rounded-sm border border-oro-viejo/40 bg-oro-viejo/[0.05] p-6 sm:p-7">
                <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-sepia">
                  {t.commissions.selectorLabel}
                </p>

                {/* Selectores de categoría que actualizan en vivo la burbuja de vista previa */}
                <div
                  role="group"
                  aria-label={t.commissions.selectorLabel}
                  className="mt-3.5 flex flex-wrap gap-2"
                >
                  {t.commissions.categories.map((category) => {
                    const isActive = category.id === selectedCategory.id;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(category.id)}
                        aria-pressed={isActive}
                        className={`cursor-pointer rounded-sm border px-3.5 py-2 font-sans text-xs font-medium tracking-wide transition-colors ${
                          isActive
                            ? 'border-ocre bg-ocre text-marfil'
                            : 'border-oro-viejo/50 bg-marfil text-sepia hover:border-ocre hover:text-carbon'
                        }`}
                      >
                        {category.label}
                      </button>
                    );
                  })}
                </div>

                {/*
                  Vista previa tipo chat estilizada solo con tokens de la paleta:
                  cabecera sobria en `carbon` y burbuja del visitante en `marfil` con borde
                  `oro-viejo`, evitando colores ajenos al sistema de diseño.
                */}
                <div className="mt-6 overflow-hidden rounded-sm border border-oro-viejo/40 bg-marfil">
                  <div className="flex items-center justify-between border-b border-oro-viejo/25 bg-carbon px-4 py-3 text-marfil">
                    <div>
                      <p className="font-serif text-lg font-medium leading-none text-marfil">
                        {t.commissions.previewContactName}
                      </p>
                      <p className="mt-1 font-sans text-[0.65rem] uppercase tracking-[0.18em] text-oro-viejo">
                        WhatsApp · +{whatsappNumber.slice(0, 2)} {whatsappNumber.slice(2)}
                      </p>
                    </div>
                    <span className="font-sans text-[0.62rem] uppercase tracking-[0.16em] text-marfil/70">
                      {t.commissions.previewHeader}
                    </span>
                  </div>

                  <div className="bg-oro-viejo/[0.08] p-5">
                    <div className="ml-auto max-w-[92%] rounded-sm rounded-tr-none border border-oro-viejo/45 bg-marfil p-4 shadow-xs">
                      <p className="font-sans text-sm leading-relaxed text-carbon">
                        “{previewMessage}”
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-3 font-sans text-xs text-sepia">
                  {t.commissions.previewEditableNote}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
