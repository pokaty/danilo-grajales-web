import { useState } from 'react';
import {
  createCategory,
  deleteCategory,
  slugifyText,
  updateCategory,
  uploadImageToArtworksBucket,
} from '../../services/portfolioService';

const EMPTY_CATEGORY = {
  name_es: '',
  name_en: '',
  slug: '',
  sort_order: 1,
  cover_image_url: '',
};

/**
 * Pestaña de Categorías (`categories`).
 *
 * Permite a Danilo crear nuevas colecciones, renombrarlas en ES/EN, cambiar su foto
 * de portada (subida al bucket `artworks`) y ajustar el orden (`sort_order`) con
 * flechas rápidas ↑ / ↓ o editando el número directamente.
 */
export default function AdminCategoriesTab({ categories = [], onChanged }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    ...EMPTY_CATEGORY,
    sort_order: categories.length + 1,
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_CATEGORY,
      sort_order: categories.length + 1,
    });
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name_es: category.name_es ?? '',
      name_en: category.name_en ?? '',
      slug: category.slug ?? '',
      sort_order: category.sort_order ?? 0,
      cover_image_url: category.cover_image_url ?? '',
    });
    setFeedback({ type: '', text: '' });
  };

  // Al escribir el nombre en español de una categoría nueva, autogeneramos el slug
  // para que Danilo no tenga que preocuparse por formatos de URL.
  const handleNameEsChange = (event) => {
    const nextName = event.target.value;
    setForm((prev) => ({
      ...prev,
      name_es: nextName,
      slug: editingId ? prev.slug : slugifyText(nextName),
    }));
  };

  const handleCoverUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFeedback({ type: '', text: '' });
    try {
      const publicUrl = await uploadImageToArtworksBucket(file, 'categorias');
      setForm((prev) => ({ ...prev, cover_image_url: publicUrl }));
      setFeedback({ type: 'success', text: 'Portada subida. Guarde la categoría para aplicar.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setFeedback({ type: '', text: '' });

    try {
      if (editingId) {
        await updateCategory(editingId, form);
        setFeedback({ type: 'success', text: 'Categoría actualizada correctamente.' });
      } else {
        await createCategory(form);
        setFeedback({ type: 'success', text: 'Categoría creada correctamente.' });
      }
      resetForm();
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  // Intercambia `sort_order` con la categoría vecina para reordenar con un clic
  const handleMoveOrder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const current = categories[index];
    const neighbor = categories[targetIndex];
    setFeedback({ type: '', text: '' });

    try {
      await Promise.all([
        updateCategory(current.id, { sort_order: neighbor.sort_order }),
        updateCategory(neighbor.id, { sort_order: current.sort_order }),
      ]);
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `¿Desea eliminar la categoría "${category.name_es}"? Solo podrá borrarse si no tiene obras asociadas.`
    );
    if (!confirmed) return;

    setFeedback({ type: '', text: '' });
    try {
      await deleteCategory(category.id);
      if (editingId === category.id) resetForm();
      setFeedback({ type: 'success', text: 'Categoría eliminada.' });
      await onChanged?.();
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-carbon">Categorías de la galería</h2>
        <p className="mt-1 font-sans text-sm text-sepia">
          Administre los nombres en ambos idiomas, la imagen de portada y el orden de aparición.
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

      {/* Formulario crear / editar categoría */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-sm border border-oro-viejo/35 bg-marfil p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-serif text-2xl font-semibold text-carbon">
            {editingId ? 'Editar categoría' : 'Nueva categoría'}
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Nombre (Español) *
            </label>
            <input
              type="text"
              required
              value={form.name_es}
              onChange={handleNameEsChange}
              placeholder="Ej. Paisajes"
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Nombre (Inglés) *
            </label>
            <input
              type="text"
              required
              value={form.name_en}
              onChange={(event) => setForm((prev) => ({ ...prev, name_en: event.target.value }))}
              placeholder="Ej. Landscapes"
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Identificador URL (slug) *
            </label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, slug: slugifyText(event.target.value) }))
              }
              placeholder="paisajes"
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
              Orden
            </label>
            <input
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, sort_order: Number(event.target.value) }))
              }
              className="mt-1.5 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3 py-2 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-sm border border-oro-viejo/40 bg-carbon/5">
              {form.cover_image_url ? (
                <img
                  src={form.cover_image_url}
                  alt="Portada categoría"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center px-2 text-center font-sans text-[0.65rem] text-sepia">
                  Sin portada
                </div>
              )}
            </div>

            <label className="inline-flex cursor-pointer items-center rounded-sm border border-ocre px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-ocre transition-colors hover:bg-ocre hover:text-marfil">
              <span>{isUploading ? 'Subiendo...' : 'Subir portada 4:3'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="cursor-pointer rounded-sm bg-ocre px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90 disabled:opacity-60"
          >
            {isSaving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Crear categoría'}
          </button>
        </div>
      </form>

      {/* Listado de categorías existentes */}
      <div className="space-y-3">
        {categories.map((category, index) => (
          <div
            key={category.id}
            className="flex flex-col gap-4 rounded-sm border border-oro-viejo/35 bg-marfil p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-sm border border-oro-viejo/35 bg-carbon/5">
                {category.cover_image_url ? (
                  <img
                    src={category.cover_image_url}
                    alt={category.name_es}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-sans text-[0.65rem] text-sepia">
                    Sin foto
                  </div>
                )}
              </div>

              <div>
                <p className="font-serif text-xl font-semibold text-carbon">
                  {category.name_es}{' '}
                  <span className="font-sans text-xs font-normal text-sepia">
                    / {category.name_en}
                  </span>
                </p>
                <p className="mt-0.5 font-sans text-xs text-sepia">
                  Orden: {category.sort_order} · URL: <code>/galeria/{category.slug}</code>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleMoveOrder(index, -1)}
                disabled={index === 0}
                title="Subir orden"
                className="cursor-pointer rounded-sm border border-oro-viejo/50 px-2.5 py-1.5 font-sans text-xs text-sepia hover:border-ocre hover:text-carbon disabled:cursor-not-allowed disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => handleMoveOrder(index, 1)}
                disabled={index === categories.length - 1}
                title="Bajar orden"
                className="cursor-pointer rounded-sm border border-oro-viejo/50 px-2.5 py-1.5 font-sans text-xs text-sepia hover:border-ocre hover:text-carbon disabled:cursor-not-allowed disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => handleEdit(category)}
                className="cursor-pointer rounded-sm border border-ocre/60 px-3 py-1.5 font-sans text-xs font-medium uppercase tracking-wider text-ocre hover:bg-ocre hover:text-marfil"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => handleDelete(category)}
                className="cursor-pointer rounded-sm border border-carbon/25 px-3 py-1.5 font-sans text-xs uppercase tracking-wider text-sepia hover:border-carbon hover:text-carbon"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
