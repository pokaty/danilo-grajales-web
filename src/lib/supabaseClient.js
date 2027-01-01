import { createClient } from '@supabase/supabase-js';

/**
 * Cliente oficial de Supabase para el portafolio de Danilo Grajales.
 *
 * Lee las variables de entorno expuestas por Vite (`VITE_SUPABASE_URL` y
 * `VITE_SUPABASE_ANON_KEY`). Si todavía no has creado tu archivo `.env`,
 * el cliente queda en `null` de forma controlada para que el sitio público
 * siga funcionando con `mockData.js` sin romper la aplicación.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

// Nombre centralizado del bucket de Storage donde se guardan las fotos del portafolio
export const ARTWORKS_BUCKET = 'artworks';

// Bandera booleana que indica a los servicios si podemos consultar la base de datos real
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Mensaje claro de diagnóstico para mostrar en consola y en `/admin/login` si falta `.env`
export const supabaseConfigMessage = isSupabaseConfigured
  ? ''
  : 'Faltan las variables VITE_SUPABASE_URL y/o VITE_SUPABASE_ANON_KEY en tu archivo .env. Copia .env.example como .env y agrega las credenciales de tu proyecto en Supabase.';

if (!isSupabaseConfigured && import.meta.env.DEV) {
  console.warn(`[Supabase] ${supabaseConfigMessage} Usando mockData.js como respaldo temporal.`);
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
