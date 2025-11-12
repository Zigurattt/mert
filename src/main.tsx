import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { initSentry } from './lib/sentry'
import { registerServiceWorker } from './utils/pushNotifications'

// Initialize Sentry for error monitoring
initSentry();

// Register service worker for push notifications
if ('serviceWorker' in navigator) {
  registerServiceWorker();
}

createRoot(document.getElementById("root")!).render(<App />);
