import { useState } from 'react';
import {
  createArtwork,
  deleteArtwork,
  updateArtwork,
  uploadImageToArtworksBucket,
} from '../../services/portfolioService';

const CURRENT_YEAR = new Date().getFullYear();

const STATUS_OPTIONS = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'por_encargo', label: 'Por encargo' },
  { value: 'vendida', label: 'Vendida' },
];

/**
 * Pestaña de Obras (`artworks`).
 *
 * Implementa la regla de negocio más importante del portafolio:
 * separa `status` (`disponible`, `por_encargo`, `vendida`) de `is_visible` (`true`/`false`),
 * permitiendo marcar una obra como vendida y decidir en un clic si se deja visible como
 * historial o se oculta al público sin borrarla.
 */
export default function AdminArtworksTab({ artworks = [], categories = [], onChanged }) {
  const defaultCategoryId = categories[0]?.id ?? '';

  const [editingId, setEditingId] = useState(null);
  const [filterCategoryId, setFilterCategoryId] = useState('all');
  const [form, setForm] = useState({
    category_id: defaultCategoryId,
    title_es: '',
    title_en: '',
    technique_es: 'Óleo sobre lienzo',
    technique_en: 'Oil on canvas',
    dimensions: '',
    year: CURRENT_YEAR,
    status: 'disponible',
    is_visible: true,
    image_url: '',
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      category_id: categories[0]?.id ?? '',
      title_es: '',
      title_en: '',
      technique_es: 'Óleo sobre lienzo',
      technique_en: 'Oil on canvas',
      dimensions: '',
      year: CURRENT_YEAR,
      status: 'disponible',
      is_visible: true,
      image_url: '',
    });
  };

  const handleEdit = (artwork) => {
    setEditingId(artwork.id);
    setForm({
      category_id: artwork.category_id ?? defaultCategoryId,
      title_es: artwork.title_es ?? '',
      title_en: artwork.title_en ?? '',
      technique_es: artwork.technique_es ?? '',
      technique_en: artwork.technique_en ?? '',
      dimensions: artwork.dimensions ?? '',
      year: artwork.year ?? CURRENT_YEAR,
      status: artwork.status ?? 'disponible',
      is_visible: Boolean(artwork.is_visible),
      image_url: artwork.image_url ?? '',
    });
    setFeedback({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sube la fotografía de la obra al bucket `artworks` (carpeta `obras/`)
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFeedback({ type: '', text: '' });
    try {
      const publicUrl = await uploadImageToArtworksBucket(file, 'obras');
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
      setFeedback({ type: 'success', text: 'Foto cargada correctamente. Ahora guarde la obra.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback({ type: '', text: '' });

    if (!form.image_url) {
      setFeedback({
        type: 'error',
        text: 'Debe subir una fotografía de la obra antes de guardar.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...form,
        category_id: form.category_id || categories[0]?.id,
      };

      if (editingId) {
        await updateArtwork(editingId, payload);
        setFeedback({ type: 'success', text: 'Obra actualizada correctamente.' });
      } else {
        await createArtwork(payload);
        setFeedback({ type: 'success', text: 'Nueva obra publicada en el catálogo.' });
      }
      resetForm();
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  // Acciones rápidas directamente en cada obra sin abrir el formulario completo
  const handleQuickStatusChange = async (artworkId, nextStatus) => {
    try {
      await updateArtwork(artworkId, { status: nextStatus });
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const handleToggleVisibility = async (artwork) => {
    try {
      await updateArtwork(artwork.id, { is_visible: !artwork.is_visible });
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const handleDelete = async (artwork) => {
    const confirmed = window.confirm(
      `¿Seguro que desea eliminar permanentemente "${artwork.title_es}"? Si solo quiere ocultarla del público, use el botón "Ocultar".`
    );
    if (!confirmed) return;

    try {
      await deleteArtwork(artwork.id);
      if (editingId === artwork.id) resetForm();
      setFeedback({ type: 'success', text: 'Obra eliminada.' });
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const getCategoryName = (categoryId) =>
    categories.find((cat) => cat.id === categoryId)?.name_es ?? 'Sin categoría';

  const filteredArtworks =
    filterCategoryId === 'all'
      ? artworks
      : artworks.filter((art) => art.category_id === filterCategoryId);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-carbon">Catálogo de obras</h2>
        <p className="mt-1 font-sans text-sm text-sepia">
          Suba pinturas horizontales, verticales o cuadradas sin recorte, cambie su estado o decida si permanecen visibles en la galería.
        </p>
      </div>

      {feedback.text && (
        <div
          role="status"
          className={`rounded-sm border px-4 py-3 font-sans text-sm ${
            feedback.type === 'error'
              ? 'border-sepia/50 bg-sepia/10 text-carbon'
              : 'border-oro-viejo bg-oro-viejo/15 text-carbon'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Formulario crear / editar obra */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-sm border border-oro-viejo/35 bg-marfil p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-serif text-2xl font-semibold text-carbon">
            {editingId ? 'Editar obra' : 'Agregar nueva obra'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer font-sans text-xs uppercase tracking-[0.16em] text-sepia hover:text-ocre"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/*
            Vista previa con `object-contain` dentro de un marco uniforme suave (`bg-oro-viejo/10`):
            así Danilo verifica la pintura completa sin recortes, sin importar si es horizontal,
            vertical o cuadrada.
          */}
          <div className="space-y-3 lg:col-span-4">
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Fotografía de la obra (cualquier proporción) *
            </label>
            <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-sm border border-oro-viejo/40 bg-oro-viejo/10 p-2">
              {form.image_url ? (
                <img
                  src={form.image_url}
                  alt="Vista previa de obra"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-center font-sans text-xs text-sepia">
                  Suba una foto horizontal, vertical o cuadrada para verla completa sin recortes
                </div>
              )}
            </div>
            <label className="inline-flex w-full cursor-pointer items-center justify-center rounded-sm border border-ocre px-4 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-ocre transition-colors hover:bg-ocre hover:text-marfil">
              <span>{isUploading ? 'Subiendo al servidor...' : 'Seleccionar foto'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          </div>

          {/* Columna de campos de ficha técnica */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Categoría *
              </label>
              <select
                required
                value={form.category_id || defaultCategoryId}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, category_id: event.target.value }))
                }
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_es}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Estado *
              </label>
              <select
                value={form.status}
                onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Título (Español) *
              </label>
              <input
                type="text"
                required
                value={form.title_es}
                onChange={(event) => setForm((prev) => ({ ...prev, title_es: event.target.value }))}
                placeholder="Ej. Nobleza en paso fino"
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Título (Inglés - opcional)
              </label>
              <input
                type="text"
                value={form.title_en}
                onChange={(event) => setForm((prev) => ({ ...prev, title_en: event.target.value }))}
                placeholder="Ej. Nobility in Paso Fino"
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Técnica (Español) *
              </label>
              <input
                type="text"
                required
                value={form.technique_es}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, technique_es: event.target.value }))
                }
                placeholder="Óleo sobre lienzo / Carboncillo sobre papel"
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Técnica (Inglés - opcional)
              </label>
              <input
                type="text"
                value={form.technique_en}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, technique_en: event.target.value }))
                }
                placeholder="Oil on canvas / Charcoal on paper"
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Medidas
              </label>
              <input
                type="text"
                value={form.dimensions}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, dimensions: event.target.value }))
                }
                placeholder="Ej. 80 x 100 cm"
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
                Año
              </label>
              <input
                type="number"
                min={1950}
                max={2100}
                value={form.year}
                onChange={(event) => setForm((prev) => ({ ...prev, year: event.target.value }))}
                className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
              />
            </div>

            {/* Interruptor independiente de visibilidad pública */}
            <div className="flex items-center justify-between rounded-sm border border-oro-viejo/35 bg-oro-viejo/[0.06] px-4 py-3 sm:col-span-2">
              <label htmlFor="artwork-visible" className="cursor-pointer font-sans text-sm text-carbon">
                Visible en el sitio público
                <span className="block text-xs text-sepia">
                  Si se desmarca, la obra queda guardada solo en su historial privado.
                </span>
              </label>
              <input
                id="artwork-visible"
                type="checkbox"
                checked={form.is_visible}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, is_visible: event.target.checked }))
                }
                className="h-5 w-5 cursor-pointer accent-ocre"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="cursor-pointer rounded-sm bg-ocre px-7 py-3 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90 disabled:opacity-60"
          >
            {isSaving ? 'Guardando...' : editingId ? 'Actualizar obra' : 'Guardar obra'}
          </button>
        </div>
      </form>

      {/* Filtro rápido por categoría para el listado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-sepia">
          Mostrando {filteredArtworks.length} de {artworks.length} obras
        </p>

        <select
          aria-label="Filtrar obras por categoría"
          value={filterCategoryId}
          onChange={(event) => setFilterCategoryId(event.target.value)}
          className="rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-xs text-carbon focus:border-ocre focus:outline-none"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name_es}
            </option>
          ))}
        </select>
      </div>

      {/* Lista de obras con controles rápidos de estado y visibilidad */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredArtworks.map((artwork) => (
          <div
            key={artwork.id}
            className={`flex flex-col gap-4 rounded-sm border p-4 transition-opacity ${
              artwork.is_visible
                ? 'border-oro-viejo/40 bg-marfil'
                : 'border-carbon/20 bg-carbon/[0.03] opacity-80'
            }`}
          >
            <div className="flex gap-4">
              {/* Miniatura con `object-contain` para que Danilo distinga cada obra completa sin recorte */}
              <div className="flex aspect-[4/3] w-28 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-oro-viejo/30 bg-oro-viejo/10 p-1.5">
                <img
                  src={artwork.image_url}
                  alt={artwork.title_es}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-sans text-[0.65rem] uppercase tracking-[0.16em] text-sepia">
                  {getCategoryName(artwork.category_id)}
                </p>
                <h4 className="truncate font-serif text-xl font-semibold text-carbon">
                  {artwork.title_es}
                </h4>
                <p className="mt-0.5 font-sans text-xs text-sepia">
                  {artwork.technique_es}
                  {artwork.dimensions ? ` · ${artwork.dimensions}` : ''}
                  {artwork.year ? ` · ${artwork.year}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-oro-viejo/25 pt-3">
              {/* Selector rápido de estado */}
              <select
                aria-label={`Estado de ${artwork.title_es}`}
                value={artwork.status}
                onChange={(event) => handleQuickStatusChange(artwork.id, event.target.value)}
                className="rounded-sm border border-oro-viejo/50 bg-marfil px-2.5 py-1.5 font-sans text-xs text-carbon focus:border-ocre focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap items-center gap-2">
                {/* Botón de visibilidad independiente del estado */}
                <button
                  type="button"
                  onClick={() => handleToggleVisibility(artwork)}
                  className={`cursor-pointer rounded-sm border px-3 py-1.5 font-sans text-xs font-medium uppercase tracking-wider transition-colors ${
                    artwork.is_visible
                      ? 'border-ocre/50 bg-ocre/10 text-ocre hover:bg-ocre hover:text-marfil'
                      : 'border-carbon/30 bg-carbon/10 text-carbon hover:bg-carbon hover:text-marfil'
                  }`}
                >
                  {artwork.is_visible ? 'Visible' : 'Oculta'}
                </button>

                <button
                  type="button"
                  onClick={() => handleEdit(artwork)}
                  className="cursor-pointer rounded-sm border border-oro-viejo/60 px-3 py-1.5 font-sans text-xs uppercase tracking-wider text-sepia hover:border-ocre hover:text-ocre"
                >
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(artwork)}
                  className="cursor-pointer rounded-sm border border-carbon/20 px-3 py-1.5 font-sans text-xs uppercase tracking-wider text-sepia hover:border-carbon hover:text-carbon"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredArtworks.length === 0 && (
          <div className="rounded-sm border border-oro-viejo/30 p-10 text-center font-sans text-sm text-sepia md:col-span-2">
            Todavía no hay obras registradas en esta vista.
          </div>
        )}
      </div>
    </div>
  );
}
