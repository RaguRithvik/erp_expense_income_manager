import React, { useState, useEffect } from 'react';
import * as FaIcons from 'react-icons/fa';

/**
 * SWUpdateBanner - Shows a small notification when a new service worker
 * version is available, prompting the user to reload.
 */
function SWUpdateBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const handleUpdate = () => setShowBanner(true);
    window.addEventListener('sw-update-available', handleUpdate);
    return () => window.removeEventListener('sw-update-available', handleUpdate);
  }, []);

  const reload = () => window.location.reload();

  if (!showBanner) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-50 rounded-xl bg-emerald-600 px-4 py-3 text-white shadow-lg sm:left-auto sm:right-4 sm:w-80">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FaIcons.FaSyncAlt className="h-4 w-4 animate-spin" />
          <span className="text-sm font-medium">New version available</span>
        </div>
        <button
          onClick={reload}
          className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold hover:bg-white/30"
        >
          Reload
        </button>
      </div>
    </div>
  );
}

export default SWUpdateBanner;
