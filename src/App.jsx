import { isMobileDevice } from './deviceRedirect.js';

const COUNTERPART_URL = import.meta.env.VITE_COUNTERPART_URL;

export default function App() {
  const detected = isMobileDevice() ? 'mobile' : 'desktop';

  return (
    <main className="app">
      <span className="badge">🖥️ Desktop App</span>
      <h1>Welcome to the desktop experience</h1>
      <p className="lede">
        This build is optimised for large screens. Visitors on a phone are
        automatically redirected to the mobile app.
      </p>

      <p className="device">
        Detected device: <strong>{detected}</strong>
      </p>

      {/* Carrying ?view=mobile tells the mobile app to keep you there. */}
      <a className="switch" href={`${COUNTERPART_URL}?view=mobile`}>
        Go to the mobile version →
      </a>
    </main>
  );
}
