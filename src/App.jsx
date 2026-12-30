import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import { DEFAULT_LANGUAGE, getLocalizedField, translations } from './i18n/translations';
import { mockSiteSettings } from './data/mockData';

/**
 * Componente raíz mínimo para la Fase 1.
 *
 * ¿Por qué aún no incluimos el Hero ni las galerías aquí?
 * Porque trabajamos por fases pequeñas: primero verificamos que Vite, React Router,
 * Tailwind CSS, Google Fonts, la paleta "Tierra con acentos de oro" y el selector
 * ES / EN en Navbar funcionen correctamente.
 */
export default function App() {
  // Estado global del idioma activo ('es' por defecto según las reglas del negocio)
  const [lang, setLang] = useState(DEFAULT_LANGUAGE);

  // Mantiene sincronizado `<html lang="es|en">` cada vez que el usuario cambia el idioma
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = translations[lang];
  const slogan = getLocalizedField(mockSiteSettings, 'slogan', lang);

  // Lista visual temporal para inspeccionar en el navegador los 6 tokens de color
  const paletteTokens = [
    { name: 'marfil', hex: '#F4EFE6', swatchClass: 'bg-marfil border border-oro-viejo/50' },
    { name: 'carbon', hex: '#1C1A18', swatchClass: 'bg-carbon' },
    { name: 'ocre', hex: '#B07A3A', swatchClass: 'bg-ocre' },
    { name: 'oro-viejo', hex: '#C8A45C', swatchClass: 'bg-oro-viejo' },
    { name: 'sepia', hex: '#6B4F3A', swatchClass: 'bg-sepia' },
    { name: 'azul-profundo', hex: '#22347A', swatchClass: 'bg-azul-profundo' },
  ];

  return (
    <div className="min-h-screen bg-marfil text-carbon">
      <Navbar lang={lang} onChangeLang={setLang} />

      {/* Contenido temporal de verificación para la Fase 1 (se reemplazará por Hero y secciones en el siguiente paso) */}
      <main className="mx-auto max-w-4xl px-6 py-16">
        <span className="inline-block rounded-full border border-oro-viejo/50 px-3 py-1 font-sans text-xs font-medium uppercase tracking-widest text-sepia">
          {t.phasePreview.badge}
        </span>

        <h1 className="mt-6 font-serif text-4xl font-semibold leading-tight text-carbon sm:text-5xl">
          {t.phasePreview.heading}
        </h1>

        <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-sepia">
          {t.phasePreview.description}
        </p>

        {/* Vista rápida del eslogan leído desde mockData.js con el helper bilingüe */}
        <blockquote className="mt-8 border-l-2 border-oro-viejo pl-5 font-serif text-2xl font-medium text-carbon">
          “{slogan}”
        </blockquote>

        {/* Muestrario de los 6 tokens configurados en src/index.css */}
        <section className="mt-10">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-sepia">
            {t.phasePreview.paletteLabel} · {t.phasePreview.activeLanguageLabel}: {lang.toUpperCase()}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {paletteTokens.map((token) => (
              <div
                key={token.name}
                className="flex items-center gap-3 rounded-lg border border-oro-viejo/30 bg-marfil p-3"
              >
                <span className={`h-8 w-8 shrink-0 rounded-full ${token.swatchClass}`} />
                <div className="min-w-0">
                  <p className="truncate font-sans text-sm font-medium text-carbon">{token.name}</p>
                  <p className="font-sans text-xs text-sepia">{token.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
