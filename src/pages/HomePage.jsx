import Hero from '../components/Hero';
import Biography from '../components/Biography';
import CategoriesSection from '../components/CategoriesSection';
import { DEFAULT_LANGUAGE } from '../i18n/translations';

/**
 * Página principal (`/`) del portafolio.
 *
 * Agrupa de forma limpia las secciones de la portada. En la Fase 2 incluye:
 * 1. Hero a pantalla completa
 * 2. Biografía breve
 * 3. Tarjetas de Categorías
 * (En la siguiente fase sumaremos aquí las secciones de Encargos y Contacto/Footer).
 */
export default function HomePage({ lang = DEFAULT_LANGUAGE }) {
  return (
    <main>
      <Hero lang={lang} />
      <Biography lang={lang} />
      <CategoriesSection lang={lang} />
    </main>
  );
}
