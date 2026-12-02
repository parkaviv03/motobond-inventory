import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Optional Google Analytics 4 initialization when VITE_GA_MEASUREMENT_ID is configured
const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
if (gaId && typeof window !== 'undefined') {
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag('js', new Date());
  gtag('config', gaId);
}

// Optional Google Search Console verification meta injection
const gscCode = import.meta.env.VITE_GSC_VERIFICATION;
if (gscCode && typeof document !== 'undefined') {
  const meta = document.createElement('meta');
  meta.name = 'google-site-verification';
  meta.content = gscCode;
  document.head.appendChild(meta);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
