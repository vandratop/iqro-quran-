import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useTranslation();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 text-white px-3.5 py-2 text-xs font-semibold shadow-lg border border-amber-400/40 max-w-[calc(100vw-2rem)]"
    >
      <WifiOff size={15} className="shrink-0" />
      <span className="truncate">{t('pwaOfflineBanner' as TranslationKeys)}</span>
    </div>
  );
};

export default OfflineIndicator;
