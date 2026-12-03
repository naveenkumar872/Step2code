import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/app.css';
import './styles/landing.css';
import './styles/learn.css';
import './styles/animations.css';
import './styles/easy.css';
import './styles/extra.css';
import './styles/ops.css';
import './styles/cond.css';
import './styles/scenes.css';
import './styles/loops.css';
import './styles/arrays.css';
import './styles/pointers.css';
import './styles/gym.css';
import './styles/debug.css';
import './styles/account.css';
import './styles/home.css';
import './styles/dsa.css';
import { App } from './App';
import { ProgressProvider } from './lib/progress';
import { installErrorReporter } from './lib/report';
import { initTheme } from './lib/theme';

installErrorReporter();
initTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </BrowserRouter>
  </StrictMode>,
);
