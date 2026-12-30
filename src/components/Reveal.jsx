import { useEffect, useRef, useState } from 'react';

/**
 * Componente reutilizable de aparición suave al hacer scroll (`Reveal`).
 *
 * ¿Por qué usar la API nativa `IntersectionObserver` en lugar de instalar una librería
 * de animaciones (como Framer Motion o AOS)?
 * 1. Mantiene el paquete final muy liviano (0 kB de dependencias extra).
 * 2. El navegador observa eficientemente cuándo entra un elemento en pantalla sin
 *    ejecutar cálculos pesados en cada píxel del evento `scroll`.
 * 3. Respeta la preferencia del sistema `prefers-reduced-motion` para accesibilidad.
 */
export default function Reveal({ children, delay = 0, className = '' }) {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    // Si el usuario tiene activada la opción "reducir movimiento" en su sistema operativo,
    // mostramos el contenido de inmediato sin desplazamiento.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            // Dejamos de observar una vez revelado para que la animación ocurra una sola vez
            // y el elemento no desaparezca si el usuario vuelve a subir.
            observer.unobserve(node);
          }
        });
      },
      {
        // Se dispara apenas un 12% del bloque asoma en pantalla, logrando una entrada natural
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(node);

    // Limpieza al desmontar el componente para evitar fugas de memoria
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      /*
       * ¿Por qué pasamos `transitionDelay` en `style` y no como clase `delay-[${delay}ms]`?
       * Porque Tailwind analiza el código de forma estática al compilar: las clases armadas
       * dinámicamente con variables no se generan en CSS, mientras que `style` funciona con
       * cualquier número de milisegundos (útil para el efecto escalonado en tarjetas).
       */
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}
