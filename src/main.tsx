import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App';
import { queryClient } from '@/shared/api/query-client';
import { Toaster } from '@/shared/components/ui/sonner';
import { SocketProvider } from '@/shared/contexts/SocketContext';
import { applyTheme, getTheme } from '@/shared/lib/utils';

applyTheme(getTheme());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SocketProvider>
        <BrowserRouter>
          <App />
          <Toaster />
        </BrowserRouter>
      </SocketProvider>
    </QueryClientProvider>
  </StrictMode>
);
