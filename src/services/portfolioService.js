import {
  ARTWORKS_BUCKET,
  isSupabaseConfigured,
  supabase,
  supabaseConfigMessage,
} from '../lib/supabaseClient';
import { mockArtworks, mockCategories, mockSiteSettings } from '../data/mockData';

/**
 * Capa de servicios de datos (Supabase + respaldo a `mockData.js`).
 *
 * ¿Por qué creamos un archivo de servicios en lugar de escribir `supabase.from(...)`
 * directamente dentro de cada componente de React?
 * 1. Mantiene los componentes enfocados solo en la interfaz visual.
 * 2. Permite cambiar entre `mockData.js` (mientras no exista `.env`) y Supabase real
 *    en un solo lugar.
 * 3. Centraliza el ordenamiento, el manejo de errores en español y la subida de fotos.
 */

// Asegura que cualquier operación de escritura o administración falle con un mensaje claro
// si aún no se han configurado las variables de entorno de Supabase.
function ensureSupabaseClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigMessage);
  }
  return supabase;
}

/**
 * Convierte un nombre legible (ej. "Arte equino" o "Paisajes del café")
 * en un `slug` limpio para URLs (`arte-equino`, `paisajes-del-cafe`).
 */
export function slugifyText(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ============================================================================
// 1. LECTURA PÚBLICA (usa `mockData.js` SOLO si Supabase aún no está configurado)
// ============================================================================

/**
 * Obtiene la fila única de configuración general (`site_settings`, id = 1).
 */
export async function getSiteSettings() {
  if (!isSupabaseConfigured || !supabase) {
    return mockSiteSettings;
  }

  // `.maybeSingle()` devuelve `null` en vez de lanzar error si la tabla aún está vacía
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar la configuración del sitio: ${error.message}`);
  }

  if (!data) {
    return mockSiteSettings;
  }

  // Garantizamos valores seguros para campos críticos (como el número de WhatsApp o
  // imágenes iniciales si Danilo todavía no las ha cargado desde el panel).
  return {
    ...mockSiteSettings,
    ...data,
    hero_image_url: data.hero_image_url || mockSiteSettings.hero_image_url,
    bio_image_url: data.bio_image_url || mockSiteSettings.bio_image_url,
    whatsapp_number: data.whatsapp_number || mockSiteSettings.whatsapp_number,
  };
}

/**
 * Obtiene las categorías ordenadas por `sort_order` ascendente.
 */
export async function getCategories() {
  if (!isSupabaseConfigured || !supabase) {
    return [...mockCategories].sort((a, b) => a.sort_order - b.sort_order);
  }

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`No se pudieron cargar las categorías: ${error.message}`);
  }

  return data ?? [];
}

/**
 * Obtiene únicamente las obras públicas (`is_visible = true`), ordenadas de más
 * recientes a más antiguas (por año y luego por fecha de creación).
 *
 * Nota de seguridad: aunque Supabase ya aplica la política RLS `is_visible = true`
 * para visitantes anónimos, repetir `.eq('is_visible', true)` aquí asegura que incluso
 * cuando Danilo navegue el sitio público con su sesión de admin abierta, las obras
 * ocultas sigan sin mostrarse en la galería pública.
 */
export async function getPublicArtworks(categoryId = null) {
  if (!isSupabaseConfigured || !supabase) {
    return mockArtworks
      .filter((art) => art.is_visible && (!categoryId || art.category_id === categoryId))
      .sort((a, b) => {
        const yearDiff = (b.year ?? 0) - (a.year ?? 0);
        if (yearDiff !== 0) return yearDiff;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }

  let query = supabase
    .from('artworks')
    .select('*')
    .eq('is_visible', true)
    .order('year', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`No se pudieron cargar las obras: ${error.message}`);
  }

  return data ?? [];
}

/**
 * Carga en paralelo toda la información necesaria para el sitio público.
 * Usar `Promise.all` hace las 3 consultas al mismo tiempo en lugar de esperar una por una.
 */
export async function getPortfolioPublicData() {
  const [siteSettings, categories, artworks] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getPublicArtworks(),
  ]);

  return {
    siteSettings,
    categories,
    artworks,
    source: isSupabaseConfigured ? 'supabase' : 'mock',
  };
}

// ============================================================================
// 2. SUBIDA DE IMÁGENES AL BUCKET `artworks` (SUPABASE STORAGE)
// ============================================================================

/**
 * Sube una imagen al bucket público `artworks` y devuelve su URL pública lista
 * para guardar en `site_settings`, `categories` o `artworks`.
 *
 * ¿Por qué anteponemos `Date.now()` al nombre del archivo?
 * Para evitar choques si Danilo sube dos fotos diferentes llamadas `IMG_001.jpg`.
 */
export async function uploadImageToArtworksBucket(file, folder = 'obras') {
  const client = ensureSupabaseClient();

  if (!file) {
    throw new Error('Seleccione una imagen antes de subirla.');
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const baseName = slugifyText(file.name.replace(/\.[^/.]+$/, '')) || 'imagen';
  const filePath = `${folder}/${Date.now()}-${baseName}.${extension}`;

  const { error: uploadError } = await client.storage
    .from(ARTWORKS_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Error al subir la imagen al bucket "${ARTWORKS_BUCKET}": ${uploadError.message}`
    );
  }

  const { data } = client.storage.from(ARTWORKS_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

// ============================================================================
// 3. ADMINISTRACIÓN: CONFIGURACIÓN GENERAL (`site_settings`)
// ============================================================================

export async function getAdminSiteSettings() {
  const client = ensureSupabaseClient();
  const { data, error } = await client
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo leer la configuración: ${error.message}`);
  }

  return data ?? { ...mockSiteSettings, id: 1 };
}

export async function updateSiteSettings(payload) {
  const client = ensureSupabaseClient();

  // Usamos `upsert` con `id: 1` (la única fila permitida por `CHECK (id = 1)` en SQL)
  // para actualizar si existe o crearla automáticamente si la tabla estuviera vacía.
  const { data, error } = await client
    .from('site_settings')
    .upsert(
      {
        id: 1,
        hero_image_url: payload.hero_image_url || null,
        slogan_es: payload.slogan_es,
        slogan_en: payload.slogan_en,
        bio_es: payload.bio_es,
        bio_en: payload.bio_en,
        bio_image_url: payload.bio_image_url || null,
        // Limpiamos espacios o símbolos del WhatsApp para mantener formato `573113070624`
        whatsapp_number: (payload.whatsapp_number || '573113070624').replace(/\D/g, ''),
        contact_email: payload.contact_email || null,
        instagram_url: payload.instagram_url || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`No se pudo guardar la configuración: ${error.message}`);
  }

  return data;
}

// ============================================================================
// 4. ADMINISTRACIÓN: CATEGORÍAS (`categories`)
// ============================================================================

export async function getAdminCategories() {
  const client = ensureSupabaseClient();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`No se pudieron cargar las categorías: ${error.message}`);
  }

  return data ?? [];
}

export async function createCategory(payload) {
  const client = ensureSupabaseClient();
  const slug = slugifyText(payload.slug || payload.name_es);

  const { data, error } = await client
    .from('categories')
    .insert({
      slug,
      name_es: payload.name_es.trim(),
      name_en: (payload.name_en || payload.name_es).trim(),
      cover_image_url: payload.cover_image_url || null,
      sort_order: Number(payload.sort_order) || 0,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`No se pudo crear la categoría: ${error.message}`);
  }

  return data;
}

export async function updateCategory(id, payload) {
  const client = ensureSupabaseClient();
  const updates = {};

  if (payload.name_es !== undefined) updates.name_es = payload.name_es.trim();
  if (payload.name_en !== undefined) updates.name_en = payload.name_en.trim();
  if (payload.slug !== undefined) updates.slug = slugifyText(payload.slug);
  if (payload.cover_image_url !== undefined) {
    updates.cover_image_url = payload.cover_image_url || null;
  }
  if (payload.sort_order !== undefined) {
    updates.sort_order = Number(payload.sort_order) || 0;
  }

  const { data, error } = await client
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`No se pudo actualizar la categoría: ${error.message}`);
  }

  return data;
}

export async function deleteCategory(id) {
  const client = ensureSupabaseClient();
  const { error } = await client.from('categories').delete().eq('id', id);

  if (error) {
    // En `02-schema-supabase.sql`, `artworks.category_id` usa `ON DELETE RESTRICT`
    // (código PostgreSQL 23503) para proteger obras de borrarse por accidente.
    if (error.code === '23503') {
      throw new Error(
        'No se puede eliminar esta categoría porque todavía tiene obras asociadas. Mueva o elimine sus obras primero.'
      );
    }
    throw new Error(`No se pudo eliminar la categoría: ${error.message}`);
  }
}

// ============================================================================
// 5. ADMINISTRACIÓN: OBRAS (`artworks` — incluye visibles y ocultas)
// ============================================================================

export async function getAdminArtworks() {
  const client = ensureSupabaseClient();
  const { data, error } = await client
    .from('artworks')
    .select('*')
    .order('year', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar las obras: ${error.message}`);
  }

  return data ?? [];
}

export async function createArtwork(payload) {
  const client = ensureSupabaseClient();
  const { data, error } = await client
    .from('artworks')
    .insert({
      category_id: payload.category_id,
      title_es: payload.title_es.trim(),
      title_en: payload.title_en?.trim() || null,
      technique_es: payload.technique_es.trim(),
      technique_en: payload.technique_en?.trim() || null,
      dimensions: payload.dimensions?.trim() || null,
      year: payload.year ? Number(payload.year) : null,
      status: payload.status || 'disponible',
      is_visible: Boolean(payload.is_visible),
      image_url: payload.image_url,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`No se pudo guardar la obra: ${error.message}`);
  }

  return data;
}

export async function updateArtwork(id, payload) {
  const client = ensureSupabaseClient();
  const updates = {};

  if (payload.category_id !== undefined) updates.category_id = payload.category_id;
  if (payload.title_es !== undefined) updates.title_es = payload.title_es.trim();
  if (payload.title_en !== undefined) updates.title_en = payload.title_en?.trim() || null;
  if (payload.technique_es !== undefined) updates.technique_es = payload.technique_es.trim();
  if (payload.technique_en !== undefined) {
    updates.technique_en = payload.technique_en?.trim() || null;
  }
  if (payload.dimensions !== undefined) updates.dimensions = payload.dimensions?.trim() || null;
  if (payload.year !== undefined) updates.year = payload.year ? Number(payload.year) : null;
  if (payload.status !== undefined) updates.status = payload.status;
  if (payload.is_visible !== undefined) updates.is_visible = Boolean(payload.is_visible);
  if (payload.image_url !== undefined) updates.image_url = payload.image_url;

  const { data, error } = await client
    .from('artworks')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`No se pudo actualizar la obra: ${error.message}`);
  }

  return data;
}

export async function deleteArtwork(id) {
  const client = ensureSupabaseClient();
  const { error } = await client.from('artworks').delete().eq('id', id);

  if (error) {
    throw new Error(`No se pudo eliminar la obra: ${error.message}`);
  }
}

// ============================================================================
// 6. ADMINISTRACIÓN: ENCARGOS (`commissions`)
// ============================================================================

export async function getCommissions() {
  const client = ensureSupabaseClient();
  const { data, error } = await client
    .from('commissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar los encargos: ${error.message}`);
  }

  return data ?? [];
}

export async function createCommission(payload) {
  const client = ensureSupabaseClient();
  const { data, error } = await client
    .from('commissions')
    .insert({
      client_name: payload.client_name.trim(),
      client_phone: payload.client_phone?.trim() || null,
      artwork_reference: payload.artwork_reference?.trim() || null,
      notes: payload.notes?.trim() || null,
      status: payload.status || 'nuevo',
    })
    .select()
    .single();

  if (error) {
    throw new Error(`No se pudo registrar el encargo: ${error.message}`);
  }

  return data;
}

export async function updateCommission(id, payload) {
  const client = ensureSupabaseClient();
  const updates = {};

  if (payload.client_name !== undefined) updates.client_name = payload.client_name.trim();
  if (payload.client_phone !== undefined) updates.client_phone = payload.client_phone?.trim() || null;
  if (payload.artwork_reference !== undefined) {
    updates.artwork_reference = payload.artwork_reference?.trim() || null;
  }
  if (payload.notes !== undefined) updates.notes = payload.notes?.trim() || null;
  if (payload.status !== undefined) updates.status = payload.status;

  const { data, error } = await client
    .from('commissions')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`No se pudo actualizar el encargo: ${error.message}`);
  }

  return data;
}

export async function deleteCommission(id) {
  const client = ensureSupabaseClient();
  const { error } = await client.from('commissions').delete().eq('id', id);

  if (error) {
    throw new Error(`No se pudo eliminar el encargo: ${error.message}`);
  }
}
