import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import './index.css';
import App from './App';
import { store } from './app/store';
import { registerServiceWorker } from './services/sw-register';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
    </Provider>
  </React.StrictMode>
);

// Register service worker for PWA offline support
registerServiceWorker();
