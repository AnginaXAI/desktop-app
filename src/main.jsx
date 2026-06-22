import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { setupDeviceRedirect } from './deviceRedirect.js';

const APP_MODE = import.meta.env.VITE_APP_MODE;
const COUNTERPART_URL = import.meta.env.VITE_COUNTERPART_URL;

// Check the device BEFORE rendering so a mis-routed visitor never sees a flash
// of the wrong app before being redirected. Also keeps watching for the device
// changing (rotation / DevTools emulation) so no manual reload is needed.
const redirecting = setupDeviceRedirect(APP_MODE, COUNTERPART_URL);

if (!redirecting) {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
