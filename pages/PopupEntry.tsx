import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePopup } from '../contexts/PopupContext';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { Save, X, Info, Sparkles, Users } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

const PopupEntry: React.FC = () => {
    const { names, saveNames } = usePopup();
    const { t, isRTL } = useTranslation();
    const [nameInput, setNameInput] = useState(names.join(', '));
    const [isSaved, setIsSaved] = useState(false);
    const navigate = useNavigate();

    const parsedPreviewNames = useMemo(
        () => nameInput.split(',').map((n) => n.trim()).filter(Boolean),
        [nameInput]
    );

    const exampleList = useMemo(
        () => t('popupExampleInput' as TranslationKeys).split(',').map((n) => n.trim()).filter(Boolean),
        [t]
    );

    const handleSave = () => {
        saveNames(nameInput);
        triggerHaptic('success');
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };

    const handleUseExample = () => {
        const exampleText = t('popupExampleInput' as TranslationKeys);
        setNameInput(exampleText);
        triggerHaptic('tap');
    };

    return (
        <div dir={isRTL ? 'rtl' : 'ltr'} className="max-w-2xl mx-auto space-y-6 pb-20">
            <div className="relative text-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-emerald-dark dark:text-white px-10">
                    {t('popupTitle' as TranslationKeys)}
                </h1>
                <button 
                    type="button"
                    onClick={() => navigate('/')} 
                    className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-0' : 'right-0'} p-2 text-gray-500 hover:text-gray-800 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition min-h-[44px] min-w-[44px] flex items-center justify-center`}
                    aria-label={t('close' as TranslationKeys)}
                >
                    <X size={24} />
                </button>
            </div>
            
            <div className="bg-white dark:bg-dark-blue-card p-5 sm:p-6 rounded-2xl shadow-md border border-gray-100 dark:border-slate-700 space-y-5">
                <div className="p-4 rounded-xl bg-emerald-dark/5 dark:bg-emerald-light/10 border border-emerald-dark/15 dark:border-emerald-light/20">
                    <p className="text-emerald-dark dark:text-emerald-light text-center italic font-medium leading-relaxed">
                        "{t('popupIntro' as TranslationKeys)}"
                    </p>
                </div>

                <div>
                    <label htmlFor="name-input" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        {t('popupNamesLabel' as TranslationKeys)}
                    </label>
                    <textarea
                        id="name-input"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        rows={4}
                        className="w-full p-3.5 bg-gray-50 dark:bg-dark-blue border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark focus:border-transparent transition"
                        placeholder={t('popupPlaceholder' as TranslationKeys)}
                        title={t('popupTooltip' as TranslationKeys)}
                    />
                </div>

                <button
                    type="button"
                    onClick={handleSave}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-dark hover:bg-opacity-90 text-white font-bold py-3 px-4 rounded-xl transition disabled:bg-gray-400 min-h-[46px] shadow-sm"
                    disabled={isSaved}
                >
                    {isSaved ? (
                        <span>{t('namesSaved' as TranslationKeys)}</span>
                    ) : (
                        <>
                            <Save size={20} />
                            <span>{t('save' as TranslationKeys)}</span>
                        </>
                    )}
                </button>

                {/* Filling Guide & Comma-Separated Example below Save button */}
                <div className="rounded-xl bg-amber-50/80 dark:bg-amber-900/15 border border-amber-200 dark:border-amber-700/50 p-4 space-y-3">
                    <div className="flex items-start gap-2.5">
                        <Info size={18} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                            <span className="font-bold text-amber-800 dark:text-amber-300">
                                {t('popupGuideHeading' as TranslationKeys)}:
                            </span>{' '}
                            {t('popupGuideText' as TranslationKeys)}
                        </p>
                    </div>

                    <div className="bg-white dark:bg-dark-blue rounded-xl p-3.5 border border-amber-200/70 dark:border-slate-700 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-emerald-dark dark:text-emerald-light flex items-center gap-1.5">
                                <Sparkles size={14} />
                                {t('popupExampleHeading' as TranslationKeys)}
                            </span>
                            <button
                                type="button"
                                onClick={handleUseExample}
                                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light hover:bg-emerald-dark hover:text-white transition"
                            >
                                {t('popupExampleFillBtn' as TranslationKeys)}
                            </button>
                        </div>

                        <p className="text-xs font-mono bg-gray-50 dark:bg-slate-800/80 p-2.5 rounded-lg text-gray-600 dark:text-gray-300 leading-relaxed border border-gray-100 dark:border-slate-700">
                            {t('popupExampleInput' as TranslationKeys)}
                        </p>

                        <div className="pt-1 border-t border-gray-100 dark:border-slate-700/80 space-y-2">
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                                <Users size={13} className="text-emerald-dark dark:text-emerald-light" />
                                <span>{t('popupPreviewHeading' as TranslationKeys)}</span>
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-gray-800 dark:text-gray-200 font-semibold ps-1">
                                {(parsedPreviewNames.length > 0 ? parsedPreviewNames : exampleList).map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PopupEntry;