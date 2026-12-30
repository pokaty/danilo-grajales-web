import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_LANGUAGE, translations } from '../i18n/translations';

/**
 * Barra de navegación principal del sitio público.
 *
 * Recibe `lang` y `onChangeLang` desde App.jsx para mantener un único estado
 * de idioma compartido por toda la aplicación (patrón "lifting state up" en React).
 */
export default function Navbar({ lang = DEFAULT_LANGUAGE, onChangeLang }) {
  // Controla si el menú desplegable móvil está abierto o cerrado en pantallas pequeñas
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Obtenemos el bloque de textos fijos correspondiente al idioma activo ('es' o 'en')
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

  // Enlaces principales del sitio público.
  // Usamos rutas con hash (`/#biografia`, etc.) para que funcionen incluso cuando el
  // visitante esté dentro de una galería (`/galeria/arte-equino`) y quiera volver a una sección.
  const navLinks = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.biography, to: '/#biografia' },
    { label: t.nav.galleries, to: '/#categorias' },
    { label: t.nav.commissions, to: '/#encargos' },
    { label: t.nav.contact, to: '/#contacto' },
  ];

  // Cierra el menú móvil al seleccionar un enlace para no tapar el contenido en celular
  const handleLinkClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    /*
     * sticky top-0 z-50: fija la barra en la parte superior al hacer scroll sin tapar
     * el contenido inicial (a diferencia de fixed).
     * bg-marfil/95 + backdrop-blur-sm: mantiene el fondo marfil de la paleta con una
     * ligera transparencia elegante al pasar sobre fotografías.
     * border-b border-oro-viejo/30: línea divisoria fina en oro viejo, acorde al estilo galería.
     */
    <header className="sticky top-0 z-50 border-b border-oro-viejo/30 bg-marfil/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Identidad del artista: enlace al inicio con tipografía editorial Cormorant Garamond */}
        <Link
          to="/"
          onClick={handleLinkClick}
          className="group flex flex-col leading-none focus:outline-none"
        >
          <span className="font-serif text-2xl font-semibold tracking-wide text-carbon transition-colors group-hover:text-ocre sm:text-[1.65rem]">
            {t.brand.name}
          </span>
          <span className="mt-1 font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] text-sepia">
            {t.brand.tagline}
          </span>
        </Link>

        {/* Navegación de escritorio: oculta en móvil (`hidden`) y visible desde pantallas medianas (`md:flex`) */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="font-sans text-sm font-normal tracking-wide text-carbon/85 transition-colors hover:text-ocre"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Controles derechos: selector de idioma ES / EN + botón hamburguesa en móvil */}
        <div className="flex items-center gap-3">
          {/*
            Selector de idioma ES / EN.
            ¿Por qué dos botones en vez de un <select>?
            Porque en un portafolio minimalista con solo 2 idiomas, un interruptor visible
            requiere un solo clic y se integra visualmente con la paleta tierra/oro.
          */}
          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className="inline-flex items-center rounded-full border border-oro-viejo/50 bg-marfil p-0.5"
          >
            {['es', 'en'].map((code) => {
              const isActive = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang?.(code)}
                  aria-pressed={isActive}
                  className={`cursor-pointer rounded-full px-3 py-1 font-sans text-xs font-medium uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-ocre text-marfil shadow-xs'
                      : 'text-sepia hover:text-carbon'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>

          {/* Botón de menú móvil: visible solo en pantallas menores a `md` (`md:hidden`) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex items-center justify-center rounded-md border border-oro-viejo/40 p-2 text-carbon transition-colors hover:border-ocre hover:text-ocre md:hidden"
          >
            {/* Ícono SVG ligero (hamburguesa / cerrar) para no instalar librerías extra todavía */}
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {isMobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Panel desplegable móvil: solo se monta en el DOM cuando el usuario lo abre */}
      {isMobileMenuOpen && (
        <nav
          aria-label="Navegación móvil"
          className="border-t border-oro-viejo/25 bg-marfil px-6 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={handleLinkClick}
                  className="block py-1 font-sans text-sm font-medium tracking-wide text-carbon transition-colors hover:text-ocre"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
