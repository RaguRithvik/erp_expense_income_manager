import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * useInstallPWA - Custom React hook for PWA installation logic
 *
 * @returns {Object} Installation state and methods
 *   - canInstall: boolean - whether the browser supports beforeinstallprompt
 *   - isInstalled: boolean - whether the app is running as a PWA
 *   - isIOS: boolean - whether the user is on iOS Safari
 *   - isStandalone: boolean - whether the app is in standalone mode
 *   - prompt: (() => Promise<{ outcome: string }>) | null - trigger install prompt
 *   - dismissIOSPrompt: () => void - hide the iOS install hint
 */
export function useInstallPWA() {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIOSHint, setShowIOSHint] = useState(false);
  const dismissedRef = useRef(false);

  // Detect iOS Safari
  const detectIOS = useCallback(() => {
    const ua = navigator.userAgent;
    const isIPad = /iPad/.test(ua) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isIPhone = /iPhone/.test(ua);
    const isIOSBrowser = isIPad || isIPhone || 
      (/Safari/.test(ua) && /AppleWebKit/.test(ua) && !/CriOS/.test(ua) && !/FxiOS/.test(ua));
    return isIOSBrowser;
  }, []);

  // Check if app is already installed (running in standalone mode)
  const checkStandalone = useCallback(() => {
    const standalone = 
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      document.referrer.includes('android-app://');
    setIsStandalone(standalone);
    return standalone;
  }, []);

  useEffect(() => {
    const ios = detectIOS();
    setIsIOS(ios);
    const installed = checkStandalone();
    setIsInstalled(installed);

    // Listen for display-mode changes
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleChange = (e) => {
      setIsStandalone(e.matches);
      setIsInstalled(e.matches);
    };
    mediaQuery.addEventListener('change', handleChange);

    // Capture the beforeinstallprompt event (Android Chrome, Desktop Chrome)
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Listen for app installed event
    const handleAppInstalled = () => {
      setCanInstall(false);
      setDeferredPrompt(null);
      setIsInstalled(true);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [detectIOS, checkStandalone]);

  // Show iOS install hint (once per session)
  const showIOSInstallHint = useCallback(() => {
    if (!dismissedRef.current && !isStandalone) {
      setShowIOSHint(true);
    }
  }, [isStandalone]);

  const dismissIOSHint = useCallback(() => {
    setShowIOSHint(false);
    dismissedRef.current = true;
  }, []);

  // Trigger the native install prompt (Android Chrome, Desktop)
  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return { outcome: 'dismissed' };

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    setDeferredPrompt(null);
    setCanInstall(false);

    if (outcome === 'accepted') {
      setIsInstalled(true);
    }

    return { outcome };
  }, [deferredPrompt]);

  return {
    canInstall,
    isInstalled,
    isIOS,
    isStandalone,
    showIOSHint,
    promptInstall,
    showIOSInstallHint,
    dismissIOSHint,
  };
}

export default useInstallPWA;
