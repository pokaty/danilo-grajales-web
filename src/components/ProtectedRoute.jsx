import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

/**
 * Componente guardián para rutas privadas (`/admin`).
 *
 * ¿Por qué necesitamos `ProtectedRoute` además de las políticas RLS en Supabase?
 * - Las políticas RLS protegen los datos en el servidor (nadie sin sesión puede escribir).
 * - `ProtectedRoute` protege la experiencia visual en React: si un visitante entra a `/admin`
 *   sin haber iniciado sesión, lo redirige inmediatamente a `/admin/login` en lugar de
 *   mostrarle un panel vacío lleno de errores de permisos.
 */
export default function ProtectedRoute({ children }) {
  const [session, setSession] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    // Si aún no está configurado Supabase en `.env`, no hay sesión posible
    if (!isSupabaseConfigured || !supabase) {
      setIsCheckingSession(false);
      return;
    }

    let isMounted = true;

    // 1. Consultamos la sesión persistida por Supabase Auth en el navegador
    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSession(data.session ?? null);
        setIsCheckingSession(false);
      }
    });

    // 2. Nos suscribimos a cambios de sesión (login, logout o expiración del token)
    //    para reaccionar al instante sin recargar la página.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isMounted) {
        setSession(nextSession ?? null);
        setIsCheckingSession(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-marfil px-6">
        <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-sepia">
          Verificando sesión...
        </p>
      </div>
    );
  }

  if (!session) {
    // `replace` reemplaza `/admin` en el historial para que el botón "Atrás" no atrape al usuario
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
