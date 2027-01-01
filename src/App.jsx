import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import GalleryPage from './pages/GalleryPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminPage from './pages/AdminPage';
import { DEFAULT_LANGUAGE } from './i18n/translations';
import { getPortfolioPublicData } from './services/portfolioService';
import { mockArtworks, mockCategories, mockSiteSettings } from './data/mockData';
import { isSupabaseConfigured } from './lib/supabaseClient';

/**
 * Componente raíz de la aplicación.
 *
 * Centraliza:
 * 1. El estado global de idioma (`lang`) para el sitio público.
 * 2. La carga de datos públicos desde `portfolioService.js` (Supabase o respaldo `mockData.js`).
 * 3. El manejo de scroll entre rutas y anclas (`/#biografia`, `/#categorias`, `/#encargos`).
 * 4. Todas las rutas oficiales: `/`, `/galeria/:slug`, `/admin/login` y `/admin`.
 */
export default function App() {
  const [lang, setLang] = useState(DEFAULT_LANGUAGE);
  const { pathname, hash } = useLocation();

  // Estado compartido de datos públicos. Si Supabase no está configurado aún, iniciamos
  // de inmediato con los mocks para que la página abra sin parpadeos; si sí está configurado,
  // `loadPublicData` trae los registros reales desde PostgreSQL.
  const [siteSettings, setSiteSettings] = useState(mockSiteSettings);
  const [categories, setCategories] = useState(
    isSupabaseConfigured ? [] : mockCategories
  );
  const [artworks, setArtworks] = useState(isSupabaseConfigured ? [] : mockArtworks);
  const [isLoadingData, setIsLoadingData] = useState(isSupabaseConfigured);

  const loadPublicData = useCallback(async () => {
    try {
      const data = await getPortfolioPublicData();
      setSiteSettings(data.siteSettings);
      setCategories(data.categories);
      setArtworks(data.artworks);
    } catch (error) {
      // Si ocurre un fallo temporal de red con Supabase, avisamos en consola sin tumbar el sitio
      console.error('[Portfolio] Error cargando datos públicos:', error);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  // Mantiene sincronizado `<html lang="es|en">` para accesibilidad y buscadores
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Scroll suave hacia anclas `#seccion` o reinicio al inicio al cambiar de ruta
  useEffect(() => {
    if (hash) {
      const targetElement = document.getElementById(hash.slice(1));
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  // Ocultamos el Navbar público dentro de `/admin` y `/admin/login` porque el panel
  // tiene su propia cabecera y navegación de administración.
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-marfil text-carbon">
      {!isAdminRoute && <Navbar lang={lang} onChangeLang={setLang} />}

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              lang={lang}
              siteSettings={siteSettings}
              categories={categories}
              artworks={artworks}
            />
          }
        />
        <Route
          path="/galeria/:slug"
          element={
            <GalleryPage
              lang={lang}
              siteSettings={siteSettings}
              categories={categories}
              artworks={artworks}
              isLoadingData={isLoadingData}
            />
          }
        />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage onDataMutated={loadPublicData} />
            </ProtectedRoute>
          }
        />
        {/* Ruta comodín: cualquier dirección desconocida vuelve suavemente al inicio */}
        <Route
          path="*"
          element={
            <HomePage
              lang={lang}
              siteSettings={siteSettings}
              categories={categories}
              artworks={artworks}
            />
          }
        />
      </Routes>
    </div>
  );
}
