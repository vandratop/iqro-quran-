
import React, { useState, useContext, useEffect, ReactNode } from 'react';
import {
  isHapticsEnabled,
  isHapticsSupported,
  setHapticsEnabledStorage,
  triggerHaptic,
} from '../utils/haptics';
import { getSingletonContext } from '../utils/singletonContext';

interface UIContextType {
  zoom: number;
  increaseZoom: () => void;
  decreaseZoom: () => void;
  isReadingMode: boolean;
  toggleReadingMode: () => void;
  setReadingMode: (active: boolean) => void;
  hapticsEnabled: boolean;
  hapticsSupported: boolean;
  toggleHaptics: () => void;
  setHapticsEnabled: (enabled: boolean) => void;
}

const UIContext = getSingletonContext<UIContextType | undefined>('ui', undefined);

export const UIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [zoom, setZoom] = useState<number>(() => {
    const savedZoom = localStorage.getItem('appZoom');
    return savedZoom ? parseFloat(savedZoom) : 1;
  });
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(() => isHapticsEnabled());
  const hapticsSupported = isHapticsSupported();

  useEffect(() => {
    localStorage.setItem('appZoom', zoom.toString());
  }, [zoom]);

  useEffect(() => {
    setHapticsEnabledStorage(hapticsEnabled);
  }, [hapticsEnabled]);

  useEffect(() => {
    if (!hapticsEnabled || !hapticsSupported) return;

    const handleGlobalClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest(
        'button, [role="button"], [role="option"], [role="switch"], a[href], summary'
      ) as HTMLElement | null;

      if (!interactive) return;
      if (
        (interactive as HTMLButtonElement).disabled ||
        interactive.getAttribute('aria-disabled') === 'true'
      ) {
        return;
      }

      // Skip tapping if the clicked control is the haptics toggle turning it off
      if (interactive.dataset.hapticsToggle === 'true') return;

      triggerHaptic('tap');
    };

    document.addEventListener('click', handleGlobalClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleGlobalClick, { capture: true });
    };
  }, [hapticsEnabled, hapticsSupported]);

  const increaseZoom = () => setZoom(prev => Math.min(prev + 0.1, 1.5));
  const decreaseZoom = () => setZoom(prev => Math.max(prev - 0.1, 0.8));

  const toggleReadingMode = () => setIsReadingMode(prev => !prev);
  const setReadingMode = (active: boolean) => setIsReadingMode(active);

  const setHapticsEnabled = (enabled: boolean) => {
    setHapticsEnabledState(enabled);
    setHapticsEnabledStorage(enabled);
    if (enabled) {
      triggerHaptic('success', true);
    }
  };

  const toggleHaptics = () => {
    setHapticsEnabled(!hapticsEnabled);
  };

  return (
    <UIContext.Provider
      value={{
        zoom,
        increaseZoom,
        decreaseZoom,
        isReadingMode,
        toggleReadingMode,
        setReadingMode,
        hapticsEnabled,
        hapticsSupported,
        toggleHaptics,
        setHapticsEnabled,
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = (): UIContextType => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
