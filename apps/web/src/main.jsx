import '@mindtech/design-tokens/fonts.css';
import '@mindtech/design-tokens/tokens.css';
import '@mindtech/design-tokens/base.css';
import './styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router-dom';
import { App } from './app.jsx';
import { routes } from './routes/routes.jsx';

const router = createBrowserRouter(routes, { basename: '/app' });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App router={router} />
  </StrictMode>,
);
