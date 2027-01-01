import { Link } from 'react-router-dom';
import Reveal from './Reveal';
import { DEFAULT_LANGUAGE, getLocalizedField, translations } from '../i18n/translations';
import { mockArtworks, mockCategories } from '../data/mockData';

/**
 * Sección de Categorías (4 tarjetas principales que navegan a `/galeria/:slug`).
 *
 * Ordena las categorías según `sort_order`, cuenta únicamente obras visibles (`is_visible`)
 * y revela cada tarjeta de forma escalonada con `<Reveal>` al entrar en pantalla.
 */
export default function CategoriesSection({
  lang = DEFAULT_LANGUAGE,
  categories = mockCategories,
  artworks = mockArtworks,
}) {
  const t = translations[lang] ?? translations[DEFAULT_LANGUAGE];

  // Copiamos el arreglo antes de ordenar para no mutar los datos originales
  const orderedCategories = [...categories].sort((a, b) => a.sort_order - b.sort_order);

  // Aunque en la UI mostramos "X obras" (lenguaje natural de galería), seguimos filtrando
  // por `is_visible` para respetar la regla de no exponer obras ocultas por el administrador.
  const getVisibleCount = (categoryId) =>
    artworks.filter((art) => art.category_id === categoryId && art.is_visible).length;

  return (
    /*
     * py-14 md:py-16: mantiene un aire limpio de museo sin excesivos espacios en blanco
     * entre Biografía y las colecciones.
     */
    <section id="categorias" className="scroll-mt-20 bg-marfil py-14 md:py-16">
      <div className="mx-auto max-w-6xl px-6">
        {/* Encabezado editorial con margen inferior controlado (`mb-8 md:mb-10`) */}
        <Reveal className="mx-auto mb-8 max-w-2xl text-center md:mb-10">
          <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-sepia">
            {t.categories.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-carbon sm:text-5xl">
            {t.categories.title}
          </h2>
          <div className="mx-auto mt-4 h-px w-16 bg-oro-viejo" aria-hidden="true" />
          <p className="mt-4 font-sans text-sm font-light leading-relaxed text-sepia sm:text-base">
            {t.categories.subtitle}
          </p>
        </Reveal>

        {/* Cuadrícula de tarjetas: 1 columna en celular, 2 columnas desde `sm:` */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {orderedCategories.map((category, index) => {
            const categoryName = getLocalizedField(category, 'name', lang);
            const visibleCount = getVisibleCount(category.id);

            // Regla del sistema de diseño: `azul-profundo` (#22347A) se usa de forma muy
            // sutil solo en Arte religioso (enlace "Ver galería →" y borde inferior al hover),
            // sin colocar etiquetas sobre la pintura para respetar la obra íntegra.
            const isSacredArt = category.slug === 'arte-religioso';

            return (
              /*
               * Retraso escalonado (`index * 100` ms): cada tarjeta entra ligeramente después
               * de la anterior (0ms, 100ms, 200ms, 300ms).
               */
              <Reveal key={category.id} delay={index * 100} className="h-full">
                <Link
                  to={`/galeria/${category.slug}`}
                  className={`group flex h-full flex-col overflow-hidden rounded-sm border border-oro-viejo/40 border-b-2 bg-marfil transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                    isSacredArt
                      ? 'hover:border-b-azul-profundo'
                      : 'hover:border-b-ocre'
                  }`}
                >
                  {/*
                    Contenedor limpio de la obra (`aspect-[4/3]` y `overflow-hidden`):
                    no lleva texto ni badges encima para que la pintura luzca sin obstrucciones;
                    al hacer hover en la tarjeta (`group`), la imagen escala suavemente 5%.
                  */}
                  <div className="aspect-[4/3] w-full overflow-hidden bg-carbon/10">
                    <img
                      src={category.cover_image_url}
                      alt={categoryName}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>

                  {/* Pie de tarjeta con título en Cormorant Garamond, conteo natural y CTA */}
                  <div className="flex flex-1 items-center justify-between gap-4 px-6 py-5">
                    <div>
                      <h3
                        className={`font-serif text-2xl font-semibold text-carbon transition-colors sm:text-[1.7rem] ${
                          isSacredArt ? 'group-hover:text-azul-profundo' : 'group-hover:text-ocre'
                        }`}
                      >
                        {categoryName}
                      </h3>
                      <p className="mt-1 font-sans text-xs tracking-wide text-sepia">
                        {t.categories.worksCount(visibleCount)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 font-sans text-xs font-medium uppercase tracking-[0.18em] transition-transform duration-300 group-hover:translate-x-1 ${
                        isSacredArt ? 'text-azul-profundo' : 'text-ocre'
                      }`}
                    >
                      {t.categories.viewGallery} →
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
