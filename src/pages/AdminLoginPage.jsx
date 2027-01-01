import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigMessage,
} from '../lib/supabaseClient';

/**
 * Página de inicio de sesión del panel de administrador (`/admin/login`).
 *
 * Usa Supabase Auth con correo y contraseña (`signInWithPassword`).
 * No incluye registro abierto ("Sign up") porque solo Danilo debe tener cuenta,
 * la cual se crea directamente desde el panel de Supabase Authentication.
 */
export default function AdminLoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Si Danilo ya tiene una sesión activa, lo enviamos directo al panel sin pedir clave otra vez
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        navigate('/admin', { replace: true });
      }
    });
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(supabaseConfigMessage);
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        // Traducimos el error más común a un mensaje claro en español
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMessage('Correo o contraseña incorrectos. Verifique e intente nuevamente.');
        } else {
          setErrorMessage(`No se pudo iniciar sesión: ${error.message}`);
        }
        return;
      }

      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Ocurrió un error inesperado al iniciar sesión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-marfil px-6 py-12 text-carbon">
      <div className="w-full max-w-md rounded-sm border border-oro-viejo/45 bg-marfil p-8 shadow-sm sm:p-10">
        <div className="text-center">
          <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.28em] text-sepia">
            Panel de administración
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-carbon sm:text-4xl">
            Danilo Grajales
          </h1>
          <div className="mx-auto mt-4 h-px w-14 bg-oro-viejo" aria-hidden="true" />
        </div>

        {/* Aviso útil si el desarrollador aún no ha configurado `.env` */}
        {!isSupabaseConfigured && (
          <div className="mt-6 rounded-sm border border-oro-viejo bg-oro-viejo/15 p-4 font-sans text-xs leading-relaxed text-carbon">
            <p className="font-semibold uppercase tracking-wider text-sepia">
              Configuración pendiente
            </p>
            <p className="mt-1">{supabaseConfigMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-sans text-xs font-medium uppercase tracking-[0.18em] text-sepia"
            >
              Correo electrónico
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="danilograjales4@gmail.com"
              className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon placeholder:text-sepia/50 focus:border-ocre focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-sans text-xs font-medium uppercase tracking-[0.18em] text-sepia"
            >
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full rounded-sm border border-oro-viejo/50 bg-marfil px-3.5 py-2.5 font-sans text-sm text-carbon placeholder:text-sepia/50 focus:border-ocre focus:outline-none"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-sm border border-sepia/40 bg-sepia/10 px-3.5 py-2.5 font-sans text-xs text-carbon"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !isSupabaseConfigured}
            className="w-full cursor-pointer rounded-sm bg-ocre px-6 py-3 font-sans text-xs font-medium uppercase tracking-[0.2em] text-marfil transition-colors hover:bg-ocre/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="mt-7 border-t border-oro-viejo/25 pt-5 text-center">
          <Link
            to="/"
            className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-sepia transition-colors hover:text-ocre"
          >
            ← Volver al portafolio público
          </Link>
        </div>
      </div>
    </div>
  );
}
