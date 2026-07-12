import React from 'react';
import * as FaIcons from 'react-icons/fa';

/**
 * PWAInstallPrompt - Floating install button that appears when the app
 * can be installed on the user's device.
 *
 * - Android Chrome: Uses beforeinstallprompt native prompt
 * - iOS Safari: Shows a custom instructional banner (iOS doesn't support beforeinstallprompt)
 * - Desktop Chrome: Uses beforeinstallprompt native prompt
 */
function PWAInstallPrompt({ useInstallPWA }) {
  const {
    canInstall,
    isIOS,
    isStandalone,
    showIOSHint,
    promptInstall,
    dismissIOSHint,
  } = useInstallPWA;

  // Don't show if already installed or running standalone
  if (isStandalone) return null;

  // Android/Desktop: Show the install button
  if (canInstall && !isIOS) {
    return (
      <button
        onClick={promptInstall}
        className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-95"
        aria-label="Install the Expense Income Manager app"
        title="Install App"
      >
        <FaIcons.FaDownload className="h-4 w-4" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  // iOS Safari: Show the instructional hint (once per session)
  if (isIOS && showIOSHint) {
    return (
      <div className="fixed bottom-24 left-4 right-4 z-40 rounded-2xl border border-emerald-200 bg-white p-4 shadow-lg sm:left-auto sm:right-4 sm:w-80">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <FaIcons.FaApple className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-800">Install this app on your iPhone</p>
            <p className="mt-1 text-xs text-slate-500">
              Tap the Share button <FaIcons.FaShareAlt className="mx-0.5 inline h-3 w-3" /> then
              "Add to Home Screen" to install.
            </p>
            <button
              onClick={dismissIOSHint}
              className="mt-3 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white"
            >
              Got it
            </button>
          </div>
          <button
            onClick={dismissIOSHint}
            className="flex-shrink-0 text-slate-400 hover:text-slate-600"
            aria-label="Dismiss"
          >
            <FaIcons.FaTimes className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default PWAInstallPrompt;
