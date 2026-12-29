import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { ToastProvider } from './components/toast.jsx';
import { AppearanceSync } from './features/account/hooks/use-appearance.js';
import { AuthProvider } from './features/auth/hooks/auth-provider.jsx';
import { createQueryClient } from './services/query-client.js';

export function App({ router }) {
  const [queryClient] = useState(() => createQueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <AppearanceSync />
          <RouterProvider router={router} />
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
