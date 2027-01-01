import Hero from '../components/Hero';
import Biography from '../components/Biography';
import CategoriesSection from '../components/CategoriesSection';
import CommissionsSection from '../components/CommissionsSection';
import Footer from '../components/Footer';
import { DEFAULT_LANGUAGE } from '../i18n/translations';
import { mockArtworks, mockCategories, mockSiteSettings } from '../data/mockData';

/**
 * Página principal (`/`) del portafolio público completo.
 *
 * Recibe `siteSettings`, `categories` y `artworks` cargados desde `portfolioService.js`
 * (Supabase real si está configurado o `mockData.js` como respaldo).
 */
export default function HomePage({
  lang = DEFAULT_LANGUAGE,
  siteSettings = mockSiteSettings,
  categories = mockCategories,
  artworks = mockArtworks,
}) {
  return (
    <>
      <main>
        <Hero lang={lang} siteSettings={siteSettings} />
        <Biography lang={lang} siteSettings={siteSettings} />
        <CategoriesSection lang={lang} categories={categories} artworks={artworks} />
        <CommissionsSection lang={lang} siteSettings={siteSettings} />
      </main>
      <Footer lang={lang} siteSettings={siteSettings} />
    </>
  );
}
