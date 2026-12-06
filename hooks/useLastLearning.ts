import { useState, useEffect } from 'react';
import { getLastLearning, LastLearningEntry, LAST_LEARNING_EVENT } from '../utils/lastLearning';

export function useLastLearning(): LastLearningEntry {
  const [lastLearning, setLastLearning] = useState<LastLearningEntry>(getLastLearning);

  useEffect(() => {
    const sync = () => {
      setLastLearning(getLastLearning());
    };
    window.addEventListener(LAST_LEARNING_EVENT, sync);
    window.addEventListener('storage', sync);
    window.addEventListener('iqro-sync-updated', sync);
    return () => {
      window.removeEventListener(LAST_LEARNING_EVENT, sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('iqro-sync-updated', sync);
    };
  }, []);

  return lastLearning;
}
