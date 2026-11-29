import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, CheckCircle2, Edit3, Plus, BookOpen } from 'lucide-react';
import { useReadingProgress, DailyGoalUnit } from '../../hooks/useReadingProgress';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { triggerHaptic } from '../../utils/haptics';

const PRESET_TARGETS = [1, 2, 5, 10];

const DailyGoalWidget: React.FC = () => {
  const { t } = useTranslation();
  const {
    dailyGoal,
    setDailyGoal,
    todayGoalAchieved,
    todayGoalPercentage,
    logDailyPages,
    logDailyManualSurah,
  } = useReadingProgress();

  const [isEditing, setIsEditing] = useState(false);
  const [draftUnit, setDraftUnit] = useState<DailyGoalUnit>(dailyGoal.unit);
  const [draftTarget, setDraftTarget] = useState<number>(dailyGoal.target);

  const isGoalMet = todayGoalAchieved >= dailyGoal.target;
  const unitLabel =
    dailyGoal.unit === 'pages'
      ? t('goalUnitPages' as TranslationKeys)
      : t('goalUnitSurahs' as TranslationKeys);

  const openEditor = () => {
    setDraftUnit(dailyGoal.unit);
    setDraftTarget(dailyGoal.target);
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setDailyGoal(draftUnit, draftTarget);
    setIsEditing(false);
    triggerHaptic('success');
  };

  const handleQuickLog = () => {
    if (dailyGoal.unit === 'pages') {
      logDailyPages(1);
    } else {
      logDailyManualSurah();
    }
    triggerHaptic('success');
  };

  return (
    <section
      aria-label={t('dailyGoalTitle' as TranslationKeys)}
      className="bg-white dark:bg-dark-blue-card p-4 sm:p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 space-y-4 min-w-0 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-dark/10 dark:bg-emerald-light/15 text-emerald-dark dark:text-emerald-light flex items-center justify-center shrink-0">
            <Target size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-emerald-dark dark:text-white leading-tight">
              {t('dailyGoalTitle' as TranslationKeys)}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('dailyGoalSubtitle' as TranslationKeys)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isGoalMet && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={14} />
              {t('goalCompletedBadge' as TranslationKeys)}
            </span>
          )}
          {!isEditing && (
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition min-h-[40px]"
            >
              <Edit3 size={14} />
              {t('setDailyGoalBtn' as TranslationKeys)}
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSave}
          className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-gray-700 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300">
                {t('goalUnitLabel' as TranslationKeys)}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDraftUnit('pages')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition min-h-[40px] ${
                    draftUnit === 'pages'
                      ? 'bg-emerald-dark text-white border-emerald-dark'
                      : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {t('goalUnitPages' as TranslationKeys)}
                </button>
                <button
                  type="button"
                  onClick={() => setDraftUnit('surahs')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition min-h-[40px] ${
                    draftUnit === 'surahs'
                      ? 'bg-emerald-dark text-white border-emerald-dark'
                      : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {t('goalUnitSurahs' as TranslationKeys)}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="daily-goal-target-input"
                className="block text-xs font-bold text-gray-600 dark:text-gray-300"
              >
                {t('goalTargetLabel' as TranslationKeys)}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="daily-goal-target-input"
                  type="number"
                  min={1}
                  max={200}
                  value={draftTarget}
                  onChange={(e) => setDraftTarget(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                  className="w-24 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-sm font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark min-h-[40px]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_TARGETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDraftTarget(preset)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                        draftTarget === preset
                          ? 'bg-gold-dark text-white'
                          : 'bg-white dark:bg-slate-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-emerald-dark'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200/70 dark:hover:bg-slate-700 transition min-h-[40px]"
            >
              {t('cancelBtn' as TranslationKeys)}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-dark text-white hover:bg-opacity-90 transition min-h-[40px]"
            >
              {t('saveGoalBtn' as TranslationKeys)}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-gray-600 dark:text-gray-300">
              {t('todayProgressLabel' as TranslationKeys)}
            </span>
            <span className="font-bold text-emerald-dark dark:text-emerald-light">
              {todayGoalAchieved} / {dailyGoal.target} {unitLabel} ({todayGoalPercentage}%)
            </span>
          </div>

          <div
            className="w-full h-3 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={todayGoalPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('todayProgressLabel' as TranslationKeys)}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isGoalMet
                  ? 'bg-gradient-to-r from-emerald-500 to-gold-dark'
                  : 'bg-emerald-dark dark:bg-emerald-400'
              }`}
              style={{ width: `${todayGoalPercentage}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleQuickLog}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-dark dark:text-emerald-light hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition min-h-[40px]"
            >
              <Plus size={14} />
              {dailyGoal.unit === 'pages'
                ? t('logOnePage' as TranslationKeys)
                : t('logOneSurah' as TranslationKeys)}
            </button>

            <Link
              to="/mushaf"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-emerald-dark dark:hover:text-emerald-light transition min-h-[40px]"
            >
              <BookOpen size={14} />
              {t('openMushafBtn' as TranslationKeys)}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};

export default DailyGoalWidget;
