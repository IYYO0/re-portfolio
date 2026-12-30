import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import 'lenis/dist/lenis.css';
import './styles/fonts.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/overlay.css';
import './styles/sections.css';
import './styles/activity.css';
import './styles/extras.css';
import './styles/motion.css';
import './styles/theme.css';
import './styles/reactbits.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
