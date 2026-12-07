import React, { useState } from 'react';
import { HelpCircle, Volume2, Mic, ArrowLeftRight, PauseCircle, VolumeX, X } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';

interface RecordingTipsButtonProps {
    className?: string;
}

const RecordingTipsButton: React.FC<RecordingTipsButtonProps> = ({ className = '' }) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    const tips = [
        { icon: Volume2, text: t('tipsRecordingStep1' as TranslationKeys) },
        { icon: Mic, text: t('tipsRecordingStep2' as TranslationKeys) },
        { icon: ArrowLeftRight, text: t('tipsRecordingStep3' as TranslationKeys) },
        { icon: PauseCircle, text: t('tipsRecordingStep4' as TranslationKeys) },
        { icon: VolumeX, text: t('tipsRecordingStep5' as TranslationKeys) },
    ];

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition min-h-[36px] ${className}`}
                aria-label={t('tipsRecordingLabel' as TranslationKeys)}
            >
                <HelpCircle size={14} className="shrink-0" />
                <span>{t('tipsRecordingLabel' as TranslationKeys)}</span>
            </button>

            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
                    onClick={() => setOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="recording-tips-modal-title"
                        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border-2 border-emerald-200 dark:border-emerald-700 p-5 sm:p-6 space-y-4 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                                    <Mic size={20} />
                                </div>
                                <h4
                                    id="recording-tips-modal-title"
                                    className="font-black text-base sm:text-lg text-slate-900 dark:text-white"
                                >
                                    {t('tipsRecordingTitle' as TranslationKeys)}
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                                aria-label={t('close')}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <ul className="space-y-2.5">
                            {tips.map((tip, idx) => {
                                const Icon = tip.icon;
                                return (
                                    <li
                                        key={idx}
                                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                                    >
                                        <Icon
                                            size={16}
                                            className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400"
                                        />
                                        <span>{tip.text}</span>
                                    </li>
                                );
                            })}
                        </ul>

                        <div className="flex justify-end pt-1">
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition min-h-[44px]"
                            >
                                {t('close')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default RecordingTipsButton;
