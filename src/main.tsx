import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-kannada';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from './hooks/useLanguage';
import { SessionProvider } from './hooks/useSession';
import { AppRoutes } from './routes/AppRoutes';
import { notificationService } from './services/notificationService';
import { migrateLegacyPhotos } from './services/photoMigration';
import './index.css';

import { startSharing } from './services/shared';

async function mount() {
  await startSharing();
  void migrateLegacyPhotos();
  notificationService.start(); // turns changes in the shared data into notifications

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <LanguageProvider>
          <SessionProvider>
            <AppRoutes />
          </SessionProvider>
        </LanguageProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}
void mount();
