import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

/**
 * Punto de entrada de React.
 *
 * ¿Por qué envolvemos <App /> dentro de <BrowserRouter> desde el inicio?
 * Porque componentes como <Navbar /> ya usan <Link> de react-router-dom;
 * tener el enrutador activo desde la Fase 1 deja listo el terreno para las
 * rutas `/`, `/galeria/:slug`, `/admin/login` y `/admin`.
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
