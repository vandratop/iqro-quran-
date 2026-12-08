

import React from 'react';
import { usePopup } from '../../contexts/PopupContext';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { Users, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FamilyPrayerPopupProps {
    onClose: () => void;
}

const FamilyPrayerPopup: React.FC<FamilyPrayerPopupProps> = ({ onClose }) => {
    const { names } = usePopup();
    const { t, isRTL } = useTranslation();

    if (names.length === 0) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div 
                dir={isRTL ? 'rtl' : 'ltr'}
                className="bg-white dark:bg-dark-blue-card w-full max-w-md rounded-2xl p-6 pt-10 space-y-4 shadow-xl relative animate-fade-in"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-3 right-3 p-1.5 text-gray-500 hover:text-gray-800 dark:hover:text-white rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                    aria-label={t('close' as TranslationKeys)}
                >
                    <X size={20} />
                </button>
                <div className="text-center space-y-4">
                    <div className="text-xs text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 pb-3 mb-3">
                        <p className="italic">
                            {t('familyPrayerHadithQuote' as TranslationKeys)}
                        </p>
                        <p className="font-semibold mt-1">{t('familyPrayerHadithSource' as TranslationKeys)}</p>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                       "{t('popupIntro' as TranslationKeys)}"
                    </p>
                    <div className="max-h-40 overflow-y-auto bg-gray-50 dark:bg-dark-blue p-3 rounded-lg text-left">
                        <ul className="space-y-1 text-gray-800 dark:text-gray-200">
                            {names.map((name, index) => (
                                <li key={index} className="font-semibold text-lg">{name}</li>
                            ))}
                        </ul>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t('familyPrayerEditHint' as TranslationKeys)} <Link to="/doa-keluarga" onClick={onClose} className="text-emerald-dark dark:text-emerald-light font-semibold hover:underline">{t('familyPrayer' as TranslationKeys)}</Link>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default FamilyPrayerPopup;