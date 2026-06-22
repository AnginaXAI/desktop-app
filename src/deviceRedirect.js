// ---------------------------------------------------------------------------
// Device detection + cross-app redirect.
//
// This same file lives in BOTH apps. The only thing that differs between them
// is the VITE_APP_MODE env var ("desktop" vs "mobile").
//
// Redirect rules (these are what prevent an infinite loop):
//   - Desktop app  -> sends MOBILE devices to the mobile app.
//   - Mobile app   -> sends DESKTOP devices to the desktop app.
//   - Each app only ever redirects devices that don't belong to it, so a
//     correctly-placed visitor is never bounced.
//
// Escape hatch: a "?view=desktop" or "?view=mobile" query param (set by the
// "switch version" links) is remembered for the session and stops the redirect,
// so a phone user can deliberately stay on the desktop site if they want.
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'preferredView';

/** Returns true if the current device looks like a phone / small touch device. */
export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;

  // Modern, reliable signal in Chromium browsers (Client Hints).
  if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
    return navigator.userAgentData.mobile;
  }

  const ua = navigator.userAgent || '';

  // iPadOS 13+ reports a Mac user-agent; distinguish it by touch support.
  const isIpadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;

  return isIpadOS || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
}

/**
 * Redirect to the counterpart app if this device doesn't belong here.
 *
 * @param {'desktop'|'mobile'} appMode  Which app this build is.
 * @param {string} counterpartUrl       URL of the other app.
 * @returns {boolean} true if a redirect was started (stop rendering the app).
 */
export function redirectForDevice(appMode, counterpartUrl) {
  if (typeof window === 'undefined' || !counterpartUrl) return false;

  // Honour an explicit, remembered "stay here" choice.
  const view = new URLSearchParams(window.location.search).get('view');
  if (view === 'desktop' || view === 'mobile') {
    try { sessionStorage.setItem(STORAGE_KEY, view); } catch { /* private mode */ }
  }
  let preferred = view;
  try { preferred = preferred || sessionStorage.getItem(STORAGE_KEY); } catch { /* ignore */ }

  if (preferred === appMode) return false; // user chose to be here — never redirect

  const deviceMode = isMobileDevice() ? 'mobile' : 'desktop';
  if (deviceMode === appMode) return false; // already in the right place

  // Wrong app for this device -> go to the counterpart.
  window.location.replace(counterpartUrl);
  return true;
}

/**
 * Run the device check on load AND whenever the viewport/device changes, so a
 * redirect happens with no manual reload — e.g. rotating a phone, or toggling
 * device emulation in DevTools.
 *
 * @param {'desktop'|'mobile'} appMode
 * @param {string} counterpartUrl
 * @returns {boolean} true if a redirect was started on load.
 */
export function setupDeviceRedirect(appMode, counterpartUrl) {
  const check = () => redirectForDevice(appMode, counterpartUrl);

  const redirectedOnLoad = check();
  if (!redirectedOnLoad) {
    // Still in the right app for now — but watch for the device changing.
    window.addEventListener('resize', check, { passive: true });
    window.addEventListener('orientationchange', check, { passive: true });
  }
  return redirectedOnLoad;
}
