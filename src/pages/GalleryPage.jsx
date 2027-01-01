import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ArtworkCard from '../components/ArtworkCard';
import ArtworkModal from '../components/ArtworkModal';
import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { mockArtworks, mockCategories, mockSiteSettings } from '../data/mockData';

/**
 * Normaliza texto quitando tildes y convirtiendo a minúsculas.
 *
 * ¿Por qué lo hacemos?
 * Cuando Danilo cargue obras desde el panel de administrador, podría escribir "Óleo",
 * "Oleo sobre lienzo" o "CARBONCILLO". Normalizar antes de comparar garantiza que los
 * filtros de Arte equino siempre coincidan aunque falte una tilde.
 */
function normalizeText(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Página de galería dinámica (`/galeria/:slug`).
 *
 * - Filtra únicamente obras con `is_visible === true` (regla de visibilidad).
 * - Ordena de más recientes a más antiguas (por `year` y luego `created_at`).
 * - Activa los filtros Todas, Óleo, Carboncillo y Disponibles solo en `arte-equino`.
 * - Integra `ArtworkModal` para inspeccionar cualquier obra en grande al hacer clic en su foto.
 */
export default function GalleryPage({
  lang = DEFAULT_LANGUAGE,
  siteSettings = mockSiteSettings,
  categories = mockCategories,
  artworks = mockArtworks,
  isLoadingData = false,
}) {
  const { slug } = useParams();
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

  // Filtro activo en Arte equino y obra seleccionada para el visor ampliado (lightbox)
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedArtwork, setSelectedArtwork] = useState(null);

  // Reinicia el filtro y cierra el visor si el visitante cambia a otra categoría
  useEffect(() => {
    setActiveFilter('all');
    setSelectedArtwork(null);
  }, [slug]);

  const category = categories.find((item) => item.slug === slug);

  // Mientras Supabase termina la carga inicial, evitamos mostrar un falso "No encontrada"
  if (!category && isLoadingData) {
    return (
      <div className="flex min-h-screen flex-col bg-marfil">
        <main className="mx-auto max-w-4xl flex-1 px-6 pt-36 pb-20 text-center">
          <p className="font-sans text-xs uppercase tracking-[0.25em] text-sepia">
            {lang === 'en' ? 'Loading gallery...' : 'Cargando galería...'}
          </p>
        </main>
        <Footer lang={lang} siteSettings={siteSettings} />
      </div>
    );
  }

  // Manejo sobrio si se ingresa una ruta de categoría inexistente
  if (!category) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="mx-auto max-w-4xl flex-1 px-6 pt-32 pb-20 text-center">
          <h1 className="font-serif text-4xl font-semibold text-carbon">
            {t.gallery.notFoundTitle}
          </h1>
          <p className="mt-4 font-sans text-base text-sepia">
            {t.gallery.notFoundDescription}
          </p>
          <Link
            to="/#categorias"
            className="mt-8 inline-flex items-center gap-2 rounded-sm bg-ocre px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
          >
            ← {t.gallery.backToHome}
          </Link>
        </main>
        <Footer lang={lang} siteSettings={siteSettings} />
      </div>
    );
  }

  const categoryName = getLocalizedField(category, 'name', lang);
  const isEquineArt = category.slug === 'arte-equino';
  const isSacredArt = category.slug === 'arte-religioso';

  // Filtramos obras visibles de la categoría y ordenamos de más reciente a más antigua
  const categoryArtworks = artworks
    .filter((art) => art.category_id === category.id && art.is_visible)
    .sort((a, b) => {
      const yearDiff = (b.year ?? 0) - (a.year ?? 0);
      if (yearDiff !== 0) return yearDiff;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  // Aplicamos los filtros de Arte equino cuando corresponda
  const displayedArtworks = categoryArtworks.filter((art) => {
    if (!isEquineArt || activeFilter === 'all') return true;

    const techniqueEs = normalizeText(art.technique_es);
    const techniqueEn = normalizeText(art.technique_en);

    if (activeFilter === 'oil') {
      return techniqueEs.includes('oleo') || techniqueEn.includes('oil');
    }
    if (activeFilter === 'charcoal') {
      return techniqueEs.includes('carboncillo') || techniqueEn.includes('charcoal');
    }
    if (activeFilter === 'available') {
      return art.status === 'disponible';
    }
    return true;
  });

  const equineFilters = [
    { id: 'all', label: t.gallery.filters.all },
    { id: 'oil', label: t.gallery.filters.oil },
    { id: 'charcoal', label: t.gallery.filters.charcoal },
    { id: 'available', label: t.gallery.filters.available },
  ];

  return (
    /*
     * `flex min-h-screen flex-col`: mantiene el Footer siempre al final de la pantalla
     * sin crear espacios raros incluso en categorías con 1 o 2 obras.
     */
    <div className="flex min-h-screen flex-col bg-marfil">
      {/* pt-28 pb-14 md:pt-32 md:pb-16: espaciado equilibrado debajo del Navbar fijo */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-28 pb-14 md:pt-32 md:pb-16">
        <Link
          to="/#categorias"
          className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.2em] text-sepia transition-colors hover:text-ocre"
        >
          <span aria-hidden="true">←</span>
          <span>{t.gallery.backToHome}</span>
        </Link>

        {/* Encabezado editorial limpio de la colección */}
        <div
          className={`mt-5 border-b pb-6 ${
            isSacredArt ? 'border-azul-profundo/30' : 'border-oro-viejo/30'
          }`}
        >
          <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-sepia">
            {t.categories.title}
          </p>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="font-serif text-4xl font-semibold text-carbon sm:text-5xl">
              {categoryName}
            </h1>
            <p className="font-sans text-xs uppercase tracking-[0.18em] text-sepia">
              {t.categories.worksCount(displayedArtworks.length)}
            </p>
          </div>

          {/* Filtros exclusivos de Arte equino (Todas, Óleo, Carboncillo, Disponibles) */}
          {isEquineArt && (
            <div
              role="group"
              aria-label={t.gallery.filterLabel}
              className="mt-5 flex flex-wrap gap-2.5"
            >
              {equineFilters.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    aria-pressed={isActive}
                    className={`cursor-pointer rounded-sm border px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                      isActive
                        ? 'border-ocre bg-ocre text-marfil'
                        : 'border-oro-viejo/50 bg-marfil text-sepia hover:border-ocre hover:text-carbon'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cuadrícula de obras: 1 columna en celular, 2 en tablet y 3 en escritorio */}
        {displayedArtworks.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {displayedArtworks.map((artwork, index) => (
              <Reveal key={artwork.id} delay={index * 80} className="h-full">
                <ArtworkCard
                  artwork={artwork}
                  lang={lang}
                  isSacredArt={isSacredArt}
                  whatsappNumber={siteSettings.whatsapp_number}
                  onSelect={setSelectedArtwork}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-sm border border-oro-viejo/35 bg-marfil px-6 py-12 text-center">
            <p className="font-sans text-base text-sepia">
              {categoryArtworks.length === 0
                ? t.gallery.emptyState
                : t.gallery.emptyFilterState}
            </p>
            {categoryArtworks.length > 0 && activeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="mt-5 cursor-pointer rounded-sm border border-ocre px-5 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.18em] text-ocre transition-colors hover:bg-ocre hover:text-marfil"
              >
                {t.gallery.resetFilter}
              </button>
            )}
          </div>
        )}
      </main>

      {/* Visor ampliado (lightbox): solo se renderiza cuando hay una obra seleccionada */}
      <ArtworkModal
        artwork={selectedArtwork}
        lang={lang}
        whatsappNumber={siteSettings.whatsapp_number}
        onClose={() => setSelectedArtwork(null)}
      />

      <Footer lang={lang} siteSettings={siteSettings} />
    </div>
  );
}
