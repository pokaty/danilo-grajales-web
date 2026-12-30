import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import GalleryPage from './pages/GalleryPage';
import { DEFAULT_LANGUAGE } from './i18n/translations';

/**
 * Componente raíz de la aplicación.
 *
 * Centraliza:
 * 1. El estado global de idioma (`lang`) compartido entre Navbar y todas las páginas.
 * 2. El manejo de scroll entre rutas y anclas (`/#biografia`, `/#categorias`).
 * 3. La tabla de rutas públicas con React Router (`/` y `/galeria/:slug`).
 */
export default function App() {
  // Idioma activo ('es' por defecto según las reglas del negocio)
  const [lang, setLang] = useState(DEFAULT_LANGUAGE);
  const { pathname, hash } = useLocation();

  // Mantiene sincronizado `<html lang="es|en">` para accesibilidad y buscadores
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  /*
   * Manejo de scroll al cambiar de ruta o hacer clic en anclas con `#`.
   * ¿Por qué hace falta este useEffect en React Router?
   * En una SPA (Single Page Application), el navegador no recarga la página al cambiar
   * de `/galeria/arte-equino` a `/#categorias` ni reinicia el scroll al entrar a una
   * galería nueva. Este efecto busca el elemento por id si hay hash, o sube al inicio.
   */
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

  return (
    <div className="min-h-screen bg-marfil text-carbon">
      <Navbar lang={lang} onChangeLang={setLang} />

      <Routes>
        <Route path="/" element={<HomePage lang={lang} />} />
        <Route path="/galeria/:slug" element={<GalleryPage lang={lang} />} />
        {/* Ruta comodín: cualquier dirección desconocida vuelve suavemente al inicio */}
        <Route path="*" element={<HomePage lang={lang} />} />
      </Routes>
    </div>
  );
}
