

import React, { useState } from 'react';
import { BookOpen, Play, Award, HelpCircle, Bookmark, Trash2 } from 'lucide-react';
import { iqroData } from '../data/iqroData';
import { useIqroProgress } from '../hooks/useIqroProgress';
import { useIqroBookmarks } from '../hooks/useIqroBookmarks';
import StudyView from './iqro/StudyView';
import PracticeView from './iqro/PracticeView';
import TajwidView from './iqro/TajwidView';
import BookmarksView from './iqro/BookmarksView';
import { IqroLevelData } from '../types'; // Import IqroLevelData type

type ViewMode = 'study' | 'practice' | 'tajwid' | 'bookmarks';

interface IqroModuleProps {
    t: any;
    // FIX: Changed levelData type to IqroLevelData
    levelData: IqroLevelData; 
}

const IqroModule: React.FC<IqroModuleProps> = ({ t, levelData }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('study');
  const { bookmarks } = useIqroBookmarks();
  
  if (!levelData) {
      return <div>{t('loading')}</div>
  }

  return (
      <div className="w-full min-w-0 overflow-hidden bg-white dark:bg-dark-blue-card p-3.5 sm:p-6 rounded-2xl shadow-md">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 sm:flex sm:justify-center sm:flex-wrap gap-2 mb-5 sm:mb-6">
            <button onClick={() => setViewMode('study')} className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${viewMode === 'study' ? 'bg-emerald-dark text-white' : 'bg-gray-100 dark:bg-dark-blue'} min-h-[44px]`}>
              <BookOpen size={16} className="shrink-0"/> <span className="truncate">{t('study')}</span>
            </button>
            <button onClick={() => setViewMode('practice')} className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${viewMode === 'practice' ? 'bg-emerald-dark text-white' : 'bg-gray-100 dark:bg-dark-blue'} min-h-[44px]`}>
              <Play size={16} className="shrink-0"/> <span className="truncate">{t('practice')}</span>
            </button>
            <button onClick={() => setViewMode('tajwid')} className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${viewMode === 'tajwid' ? 'bg-emerald-dark text-white' : 'bg-gray-100 dark:bg-dark-blue'} min-h-[44px]`}>
              <Award size={16} className="shrink-0"/> <span className="truncate">{t('tajwid')}</span>
            </button>

            <button onClick={() => setViewMode('bookmarks')} className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 relative ${viewMode === 'bookmarks' ? 'bg-emerald-dark text-white' : 'bg-gray-100 dark:bg-dark-blue'} min-h-[44px]`}>
              <Bookmark size={16} className="shrink-0"/> <span className="truncate">{t('bookmarksMode')}</span>
              {bookmarks.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 text-xs bg-red-500 text-white rounded-full flex items-center justify-center">{bookmarks.length}</span>}
            </button>
        </div>

        {/* FIX: Ensure levelData is passed with correct type. Already done by fixing IqroModuleProps */}
        {viewMode === 'study' && <StudyView levelData={levelData} />}
        {viewMode === 'practice' && <PracticeView levelData={levelData} />}
        {viewMode === 'tajwid' && <TajwidView />}
        {viewMode === 'bookmarks' && <BookmarksView onNavigate={(level) => { /* Navigation is now handled by parent */ }} />}
      </div>
  );
};

export default IqroModule;