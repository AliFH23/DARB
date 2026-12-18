import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { CacheProvider } from '@emotion/react';
import '@fontsource-variable/readex-pro';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { rtlCache } from './theme/rtlCache';
import ThemeModeProvider from './context/ThemeModeProvider';
import NotificationProvider from './context/NotificationProvider';
import AuthProvider from './context/AuthProvider';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CacheProvider value={rtlCache}>
      <BrowserRouter>
        <ThemeModeProvider>
          <NotificationProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </NotificationProvider>
        </ThemeModeProvider>
      </BrowserRouter>
    </CacheProvider>
  </StrictMode>,
);