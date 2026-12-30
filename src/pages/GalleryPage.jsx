import { Link, useParams } from 'react-router-dom';
import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { mockArtworks, mockCategories } from '../data/mockData';

/**
 * Vista placeholder para la ruta dinámica `/galeria/:slug`.
 *
 * ¿Por qué creamos esta página sencilla desde la Fase 2?
 * Para comprobar desde ya que las 4 tarjetas de Categorías navegan correctamente con
 * React Router (`useParams()`), leen el `slug` de la URL y respetan el idioma ES/EN.
 * En la siguiente fase reemplazaremos el aviso temporal por la galería completa de obras.
 */
export default function GalleryPage({ lang = DEFAULT_LANGUAGE }) {
  // `useParams` lee el parámetro `:slug` definido en la ruta `/galeria/:slug` de App.jsx
  const { slug } = useParams();
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

  // Buscamos la categoría que corresponde al `slug` de la URL actual
  const category = mockCategories.find((item) => item.slug === slug);

  // Si alguien escribe una URL que no existe (ej. `/galeria/cualquier-cosa`),
  // mostramos una pantalla amigable en lugar de un error en blanco.
  if (!category) {
    return (
      /* pt-32 compensa la altura del Navbar fijo (`fixed top-0`) para que nunca tape el título */
      <main className="mx-auto max-w-4xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-serif text-4xl font-semibold text-carbon">
          {t.gallery.notFoundTitle}
        </h1>
        <p className="mt-4 font-sans text-base text-sepia">
          {t.gallery.notFoundDescription}
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-ocre px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90"
        >
          ← {t.gallery.backToHome}
        </Link>
      </main>
    );
  }

  const categoryName = getLocalizedField(category, 'name', lang);
  const visibleArtworks = mockArtworks.filter(
    (art) => art.category_id === category.id && art.is_visible
  );
  const isSacredArt = category.slug === 'arte-religioso';

  return (
    /* pt-28 sm:pt-32 compensa el Navbar fijo superior en rutas distintas a `/` */
    <main className="mx-auto max-w-5xl px-6 pt-28 pb-16 sm:pt-32 sm:pb-24">
      {/* Navegación de regreso al inicio */}
      <Link
        to="/#categorias"
        className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.2em] text-sepia transition-colors hover:text-ocre"
      >
        <span aria-hidden="true">←</span>
        <span>{t.gallery.backToHome}</span>
      </Link>

      {/* Encabezado de la categoría seleccionada */}
      <div className="mt-8 border-b border-oro-viejo/30 pb-8">
        <span
          className={`inline-block rounded-sm px-3 py-1 font-sans text-[0.65rem] font-medium uppercase tracking-[0.2em] ${
            isSacredArt
              ? 'bg-azul-profundo text-marfil'
              : 'border border-oro-viejo/50 text-sepia'
          }`}
        >
          {t.gallery.placeholderBadge}
        </span>

        <h1 className="mt-4 font-serif text-4xl font-semibold text-carbon sm:text-5xl">
          {categoryName}
        </h1>

        <p className="mt-2 font-sans text-sm text-sepia">
          {t.categories.worksCount(visibleArtworks.length)} · <code className="text-xs">/galeria/{category.slug}</code>
        </p>
      </div>

      {/* Aviso temporal de Fase 2 */}
      <div className="mt-10 rounded-sm border border-oro-viejo/40 bg-marfil p-8">
        <p className="font-sans text-base leading-relaxed text-carbon/90">
          {t.gallery.placeholderNotice}
        </p>
      </div>
    </main>
  );
}
