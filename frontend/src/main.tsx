import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App.tsx';

const queryClient = new QueryClient();

// Suppress browser extension errors that don't affect application functionality
// Must be done before React renders to catch all extension errors
window.addEventListener('error', (event) => {
  // Suppress "Cannot read properties of undefined (reading 'control')" from password managers
  const isExtensionError =
    event.filename?.includes('content_script.js') ||
    event.message?.includes("Cannot read properties of undefined (reading 'control')") ||
    event.message?.includes("reading 'control'");

  if (isExtensionError) {
    event.preventDefault();
    event.stopImmediatePropagation?.();
    return false;
  }
}, true);

// Also suppress unhandled rejection errors from extensions
window.addEventListener('unhandledrejection', (event) => {
  const isExtensionError =
    event.reason?.message?.includes("Cannot read properties of undefined (reading 'control')") ||
    event.reason?.message?.includes("reading 'control'");

  if (isExtensionError) {
    event.preventDefault();
    return false;
  }
}, true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
