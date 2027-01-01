import { useEffect, useState } from 'react';
import {
  updateSiteSettings,
  uploadImageToArtworksBucket,
} from '../../services/portfolioService';

/**
 * Pestaña de Configuración general (`site_settings`).
 *
 * Permite a Danilo editar sin tocar código:
 * - Eslogan y biografía en español e inglés
 * - Foto de portada (Hero) y foto de biografía subiéndolas al bucket `artworks`
 * - Número de WhatsApp, correo electrónico y enlace de Instagram
 */
export default function AdminSettingsTab({ settings, onSaved }) {
  const [form, setForm] = useState({
    slogan_es: '',
    slogan_en: '',
    bio_es: '',
    bio_en: '',
    hero_image_url: '',
    bio_image_url: '',
    whatsapp_number: '573113070624',
    contact_email: '',
    instagram_url: '',
  });
  const [uploadingField, setUploadingField] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Sincroniza el formulario cuando llegan los datos reales desde Supabase
  useEffect(() => {
    if (!settings) return;
    setForm({
      slogan_es: settings.slogan_es ?? '',
      slogan_en: settings.slogan_en ?? '',
      bio_es: settings.bio_es ?? '',
      bio_en: settings.bio_en ?? '',
      hero_image_url: settings.hero_image_url ?? '',
      bio_image_url: settings.bio_image_url ?? '',
      whatsapp_number: settings.whatsapp_number ?? '573113070624',
      contact_email: settings.contact_email ?? '',
      instagram_url: settings.instagram_url ?? '',
    });
  }, [settings]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  // Sube la foto elegida al bucket `artworks` (carpeta `sitio/`) y coloca la URL pública en el campo
  const handleImageUpload = (fieldName) => async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingField(fieldName);
    setFeedback({ type: '', text: '' });
    try {
      const publicUrl = await uploadImageToArtworksBucket(file, 'sitio');
      setForm((prev) => ({ ...prev, [fieldName]: publicUrl }));
      setFeedback({
        type: 'success',
        text: 'Imagen subida correctamente. Recuerde presionar "Guardar configuración" para publicar el cambio.',
      });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setUploadingField(null);
      // Limpia el input para permitir volver a elegir el mismo archivo si se desea
      event.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setFeedback({ type: '', text: '' });

    try {
      const updated = await updateSiteSettings(form);
      onSaved?.(updated);
      setFeedback({
        type: 'success',
        text: 'Configuración guardada correctamente en Supabase.',
      });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-carbon">
          Configuración general del sitio
        </h2>
        <p className="mt-1 font-sans text-sm text-sepia">
          Actualice el eslogan, la biografía, las fotos principales y sus canales de contacto.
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

      {/* Bloque 1: Eslogan bilingüe */}
      <div className="grid grid-cols-1 gap-5 rounded-sm border border-oro-viejo/35 bg-marfil p-6 md:grid-cols-2">
        <div>
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Eslogan (Español) *
          </label>
          <input
            type="text"
            required
            value={form.slogan_es}
            onChange={handleChange('slogan_es')}
            className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Eslogan (Inglés) *
          </label>
          <input
            type="text"
            required
            value={form.slogan_en}
            onChange={handleChange('slogan_en')}
            className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
          />
        </div>
      </div>

      {/* Bloque 2: Biografía bilingüe */}
      <div className="grid grid-cols-1 gap-5 rounded-sm border border-oro-viejo/35 bg-marfil p-6 md:grid-cols-2">
        <div>
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Biografía (Español)
          </label>
          <textarea
            rows={5}
            value={form.bio_es}
            onChange={handleChange('bio_es')}
            className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Biografía (Inglés)
          </label>
          <textarea
            rows={5}
            value={form.bio_en}
            onChange={handleChange('bio_en')}
            className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
          />
        </div>
      </div>

      {/* Bloque 3: Fotos de inicio (Hero) y Biografía subidas al bucket `artworks` */}
      <div className="grid grid-cols-1 gap-6 rounded-sm border border-oro-viejo/35 bg-marfil p-6 md:grid-cols-2">
        {/* Foto de inicio */}
        <div className="space-y-3">
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Foto de portada (Hero)
          </label>
          <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-oro-viejo/35 bg-carbon/5">
            {form.hero_image_url ? (
              <img
                src={form.hero_image_url}
                alt="Vista previa portada"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-sans text-xs text-sepia">
                Sin imagen asignada
              </div>
            )}
          </div>
          <label className="inline-flex cursor-pointer items-center rounded-sm border border-ocre px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-ocre transition-colors hover:bg-ocre hover:text-marfil">
            <span>
              {uploadingField === 'hero_image_url' ? 'Subiendo foto...' : 'Subir foto de portada'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload('hero_image_url')}
              disabled={uploadingField !== null}
              className="hidden"
            />
          </label>
        </div>

        {/* Foto de biografía */}
        <div className="space-y-3">
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Foto de biografía
          </label>
          <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-oro-viejo/35 bg-carbon/5">
            {form.bio_image_url ? (
              <img
                src={form.bio_image_url}
                alt="Vista previa biografía"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-sans text-xs text-sepia">
                Sin imagen asignada
              </div>
            )}
          </div>
          <label className="inline-flex cursor-pointer items-center rounded-sm border border-ocre px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-ocre transition-colors hover:bg-ocre hover:text-marfil">
            <span>
              {uploadingField === 'bio_image_url' ? 'Subiendo foto...' : 'Subir foto de biografía'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload('bio_image_url')}
              disabled={uploadingField !== null}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Bloque 4: Contacto y redes */}
      <div className="grid grid-cols-1 gap-5 rounded-sm border border-oro-viejo/35 bg-marfil p-6 md:grid-cols-3">
        <div>
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            WhatsApp (solo números)
          </label>
          <input
            type="text"
            value={form.whatsapp_number}
            onChange={handleChange('whatsapp_number')}
            placeholder="573113070624"
            className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Correo electrónico
          </label>
          <input
            type="email"
            value={form.contact_email}
            onChange={handleChange('contact_email')}
            placeholder="danilograjales4@gmail.com"
            className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-sans text-xs font-medium uppercase tracking-[0.16em] text-sepia">
            Enlace de Instagram
          </label>
          <input
            type="url"
            value={form.instagram_url}
            onChange={handleChange('instagram_url')}
            placeholder="https://www.instagram.com/danilograjales"
            className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon focus:border-ocre focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || uploadingField !== null}
          className="cursor-pointer rounded-sm bg-ocre px-7 py-3 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Guardando...' : 'Guardar configuración'}
        </button>
      </div>
    </form>
  );
}
