import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DEFAULT_LANGUAGE, translations } from '../i18n/translations';

/**
 * Barra de navegación principal del sitio público.
 *
 * Comportamiento visual según contexto:
 * - En la página de inicio (`/`) y en la parte superior (`scrollY < 40`): es transparente
 *   con texto en `marfil`, fundiéndose sobre la pintura del Hero como una sola pieza.
 * - Al hacer scroll (`scrollY >= 40`), al abrir el menú móvil o en cualquier otra ruta
 *   (ej. `/galeria/:slug`): transiciona suavemente a fondo `marfil/95` con texto `carbon`.
 */
export default function Navbar({ lang = DEFAULT_LANGUAGE, onChangeLang }) {
  // Controla si el menú desplegable móvil está abierto o cerrado en pantallas pequeñas
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Controla si el usuario ya bajó al menos 40px para activar el fondo sólido del Navbar
  const [isScrolled, setIsScrolled] = useState(false);

  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  // Escucha el scroll vertical de la ventana para alternar entre modo transparente y sólido.
  // Usamos `{ passive: true }` para avisar al navegador que no bloquearemos el desplazamiento,
  // mejorando la fluidez especialmente en celulares.
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY >= 40);
    };

    // Evaluamos el estado inicial al montar o cambiar de ruta
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  // Solo mostramos la barra transparente si estamos en `/`, arriba del todo y con el menú
  // móvil cerrado (al abrir el menú móvil pasamos a fondo sólido para mantener legibilidad).
  const isTransparent = isHomePage && !isScrolled && !isMobileMenuOpen;

  // Obtenemos el bloque de textos fijos correspondiente al idioma activo ('es' o 'en')
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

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
     * fixed top-0 left-0 right-0 z-50: fija la barra encima del Hero sin empujar la pintura
     * hacia abajo, permitiendo que el Hero ocupe el 100% real de la pantalla (`min-h-screen`).
     * transition-all duration-300: suaviza el cambio de fondo, borde y colores al hacer scroll.
     */
    <header
      className={`fixed top-0 right-0 left-0 z-50 border-b transition-all duration-300 ${
        isTransparent
          ? 'border-transparent bg-transparent'
          : 'border-oro-viejo/30 bg-marfil/95 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Identidad del artista: cambia de `marfil` sobre el Hero a `carbon` en estado sólido */}
        <Link
          to="/"
          onClick={handleLinkClick}
          className="group flex flex-col leading-none focus:outline-none"
        >
          <span
            className={`font-serif text-2xl font-semibold tracking-wide transition-colors sm:text-[1.65rem] ${
              isTransparent
                ? 'text-marfil group-hover:text-oro-viejo'
                : 'text-carbon group-hover:text-ocre'
            }`}
          >
            {t.brand.name}
          </span>
          <span
            className={`mt-1 font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] transition-colors ${
              isTransparent ? 'text-marfil/80' : 'text-sepia'
            }`}
          >
            {t.brand.tagline}
          </span>
        </Link>

        {/* Navegación de escritorio: oculta en móvil (`hidden`) y visible desde `md:flex` */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`font-sans text-sm font-normal tracking-wide transition-colors ${
                isTransparent
                  ? 'text-marfil/90 hover:text-oro-viejo'
                  : 'text-carbon/85 hover:text-ocre'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Controles derechos: selector de idioma ES / EN + botón hamburguesa en móvil */}
        <div className="flex items-center gap-3">
          {/*
            Selector de idioma ES / EN.
            En modo transparente agrega un ligero velo oscuro (`bg-carbon/25`) y borde suave
            en `marfil` para que ambos botones sigan siendo legibles sobre cualquier foto.
          */}
          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className={`inline-flex items-center rounded-full border p-0.5 transition-colors duration-300 ${
              isTransparent
                ? 'border-marfil/40 bg-carbon/25 backdrop-blur-xs'
                : 'border-oro-viejo/50 bg-marfil'
            }`}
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
                      : isTransparent
                        ? 'text-marfil/85 hover:text-marfil'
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
            className={`inline-flex items-center justify-center rounded-md border p-2 transition-colors md:hidden ${
              isTransparent
                ? 'border-marfil/45 text-marfil hover:border-oro-viejo hover:text-oro-viejo'
                : 'border-oro-viejo/40 text-carbon hover:border-ocre hover:text-ocre'
            }`}
          >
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

      {/* Panel desplegable móvil: siempre sobre fondo `marfil` para máxima legibilidad */}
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
