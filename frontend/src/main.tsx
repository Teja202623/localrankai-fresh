import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App.tsx';

const queryClient = new QueryClient();

// Suppress browser extension errors that don't affect application functionality
window.addEventListener('error', (event) => {
  // Suppress "Cannot read properties of undefined (reading 'control')" from password managers
  if (event.message?.includes("Cannot read properties of undefined (reading 'control')")) {
    event.preventDefault();
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
