import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import {
  getAdminArtworks,
  getAdminCategories,
  getAdminSiteSettings,
  getCommissions,
} from '../services/portfolioService';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';
import AdminCategoriesTab from '../components/admin/AdminCategoriesTab';
import AdminArtworksTab from '../components/admin/AdminArtworksTab';
import AdminCommissionsTab from '../components/admin/AdminCommissionsTab';

const ADMIN_TABS = [
  { id: 'artworks', label: 'Obras' },
  { id: 'commissions', label: 'Encargos' },
  { id: 'categories', label: 'Categorías' },
  { id: 'settings', label: 'Configuración general' },
];

/**
 * Panel de administrador principal (`/admin`).
 *
 * Está protegido por `<ProtectedRoute>` en `App.jsx`.
 * Organiza las 4 áreas de gestión en pestañas claras y sin jerga técnica:
 * - Obras (crear, editar, subir foto 4:3, cambiar estado y visibilidad)
 * - Encargos (registro manual y cambio de estado de pedidos de WhatsApp)
 * - Categorías (crear, renombrar, reordenar y cambiar portada)
 * - Configuración general (eslogan, biografía, fotos principales y contacto)
 */
export default function AdminPage({ onDataMutated }) {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('artworks');
  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [artworks, setArtworks] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Carga las 4 tablas en paralelo desde Supabase con la sesión autenticada
  const loadAdminData = useCallback(async () => {
    setLoadError('');
    try {
      const [settingsData, categoriesData, artworksData, commissionsData] =
        await Promise.all([
          getAdminSiteSettings(),
          getAdminCategories(),
          getAdminArtworks(),
          getCommissions(),
        ]);

      setSettings(settingsData);
      setCategories(categoriesData);
      setArtworks(artworksData);
      setCommissions(commissionsData);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  // Refresca tanto los datos del panel como el caché en memoria del sitio público (`App.jsx`)
  const handleDataChanged = async () => {
    await loadAdminData();
    await onDataMutated?.();
  };

  const handleSignOut = async () => {
    await supabase?.auth.signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-marfil text-carbon">
      {/* Cabecera propia del panel de administración (independiente del Navbar público) */}
      <header className="border-b border-oro-viejo/35 bg-carbon text-marfil">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.25em] text-oro-viejo">
              Panel de administración
            </p>
            <h1 className="mt-0.5 font-serif text-2xl font-semibold text-marfil sm:text-3xl">
              Danilo Grajales
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="rounded-sm border border-oro-viejo/50 px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-marfil transition-colors hover:border-marfil"
            >
              Ver sitio público ↗
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="cursor-pointer rounded-sm bg-ocre px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-marfil transition-colors hover:bg-ocre/90"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {/* Barra de pestañas */}
      <div className="border-b border-oro-viejo/30 bg-marfil">
        <nav
          aria-label="Secciones de administración"
          className="mx-auto flex max-w-6xl flex-wrap gap-2 px-6 py-3"
        >
          {ADMIN_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-sm border px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  isActive
                    ? 'border-ocre bg-ocre text-marfil'
                    : 'border-oro-viejo/40 bg-marfil text-sepia hover:border-ocre hover:text-carbon'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contenido de la pestaña activa */}
      <main className="mx-auto max-w-6xl px-6 py-10">
        {loadError && (
          <div className="mb-6 rounded-sm border border-sepia/50 bg-sepia/10 p-4 font-sans text-sm text-carbon">
            {loadError}
          </div>
        )}

        {isLoading ? (
          <div className="py-16 text-center">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-sepia">
              Cargando datos del taller...
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'artworks' && (
              <AdminArtworksTab
                artworks={artworks}
                categories={categories}
                onChanged={handleDataChanged}
              />
            )}

            {activeTab === 'commissions' && (
              <AdminCommissionsTab
                commissions={commissions}
                onChanged={loadAdminData}
              />
            )}

            {activeTab === 'categories' && (
              <AdminCategoriesTab
                categories={categories}
                onChanged={handleDataChanged}
              />
            )}

            {activeTab === 'settings' && (
              <AdminSettingsTab
                settings={settings}
                onSaved={async (updated) => {
                  setSettings(updated);
                  await onDataMutated?.();
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
