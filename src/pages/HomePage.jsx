import Hero from '../components/Hero';
import Biography from '../components/Biography';
import CategoriesSection from '../components/CategoriesSection';
import CommissionsSection from '../components/CommissionsSection';
import Footer from '../components/Footer';
import { DEFAULT_LANGUAGE } from '../i18n/translations';

/**
 * Página principal (`/`) del portafolio público completo.
 *
 * Orden de secciones definido en `docs/01-documento-maestro.md`:
 * 1. Hero a pantalla completa
 * 2. Biografía breve (`#biografia`)
 * 3. Galería de obras / Categorías (`#categorias`)
 * 4. Encargos (`#encargos`)
 * 5. Contacto y redes (`#contacto` en el Footer)
 */
export default function HomePage({ lang = DEFAULT_LANGUAGE }) {
  return (
    <>
      <main>
        <Hero lang={lang} />
        <Biography lang={lang} />
        <CategoriesSection lang={lang} />
        <CommissionsSection lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}
