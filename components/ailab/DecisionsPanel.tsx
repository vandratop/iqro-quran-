import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Scale, Loader2, CheckCircle2, AlertCircle, BookmarkPlus, Volume2 } from 'lucide-react';
import {
  DecisionAnswerResult,
  DecisionQuestionInput,
  runGeminiDecisions,
} from '../../services/geminiLabService';
import { languages, useTranslation } from '../../contexts/LanguageContext';
import { translateTexts } from '../../services/geminiService';
import { mapLanguageToBcp47, speakWithWebSpeech } from '../../utils/webSpeech';
import { useFirebase } from '../../contexts/FirebaseContext';
import { useUserAccount } from '../../contexts/UserAccountContext';
import { formatGeminiUiError, getGeminiAuthMode, isGoogleOrGmailUser } from '../../utils/authHelpers';

interface DecisionsPanelProps {
  onSaveNote: (kind: 'decision', title: string, summary: string) => Promise<void>;
}

type PresetId = 'placement' | 'tajwid' | 'custom';

const DecisionsPanel: React.FC<DecisionsPanelProps> = ({ onSaveNote }) => {
  const { t, currentLanguage, isRTL } = useTranslation();
  const { firebaseUser } = useFirebase();
  const { currentAccount } = useUserAccount();
  const isGoogleUser = isGoogleOrGmailUser(firebaseUser, currentAccount);
  const authMode = getGeminiAuthMode(firebaseUser, currentAccount);

  const presetSamples = useMemo<Record<PresetId, { label: string; sampleInput: string }>>(
    () => ({
      placement: {
        label: t('aiLabDecPresetPlacementLabel'),
        sampleInput: t('aiLabDecPresetPlacementSample'),
      },
      tajwid: {
        label: t('aiLabDecPresetTajwidLabel'),
        sampleInput: t('aiLabDecPresetTajwidSample'),
      },
      custom: {
        label: t('aiLabDecPresetCustomLabel'),
        sampleInput: t('aiLabDecPresetCustomSample'),
      },
    }),
    [t]
  );

  const [preset, setPreset] = useState<PresetId>('placement');
  const [inputText, setInputText] = useState(() => t('aiLabDecPresetPlacementSample'));
  const [customNoulPrompt, setCustomNoulPrompt] = useState(() => t('aiLabDecCustomNoulDefault'));
  const [customChoicesRaw, setCustomChoicesRaw] = useState(() => t('aiLabDecCustomChoicesDefault'));
  const [customScoreRaw, setCustomScoreRaw] = useState(() => t('aiLabDecCustomScoreDefault'));

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, DecisionAnswerResult> | null>(null);
  const [translatedLegend, setTranslatedLegend] = useState<Record<string, Record<string, string>>>({});
  const [translatedChoices, setTranslatedChoices] = useState<Record<string, Record<string, string>>>({});
  const [isSaving, setIsSaving] = useState(false);

  const prevSamplesRef = useRef({
    placement: t('aiLabDecPresetPlacementSample'),
    tajwid: t('aiLabDecPresetTajwidSample'),
    custom: t('aiLabDecPresetCustomSample'),
    noul: t('aiLabDecCustomNoulDefault'),
    choices: t('aiLabDecCustomChoicesDefault'),
    score: t('aiLabDecCustomScoreDefault'),
  });

  const activeLanguageName = useMemo(
    () => languages.find((l) => l.code === currentLanguage)?.name || 'English',
    [currentLanguage]
  );

  // Sync default sample inputs & translate active evaluation rubrics when language switches
  useEffect(() => {
    const prev = prevSamplesRef.current;
    const nextSamples = {
      placement: t('aiLabDecPresetPlacementSample'),
      tajwid: t('aiLabDecPresetTajwidSample'),
      custom: t('aiLabDecPresetCustomSample'),
      noul: t('aiLabDecCustomNoulDefault'),
      choices: t('aiLabDecCustomChoicesDefault'),
      score: t('aiLabDecCustomScoreDefault'),
    };

    if (inputText === prev[preset]) {
      setInputText(nextSamples[preset]);
    }
    if (customNoulPrompt === prev.noul) setCustomNoulPrompt(nextSamples.noul);
    if (customChoicesRaw === prev.choices) setCustomChoicesRaw(nextSamples.choices);
    if (customScoreRaw === prev.score) setCustomScoreRaw(nextSamples.score);

    prevSamplesRef.current = nextSamples;
  }, [t, preset, inputText, customNoulPrompt, customChoicesRaw, customScoreRaw]);

  const getStaticChoiceLabel = (rawKey: string): string => {
    const normalized = rawKey.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const knownMap: Record<string, any> = {
      iqro_1: 'aiLabDecChoiceIqro1',
      iqro_2_3: 'aiLabDecChoiceIqro23',
      iqro_4: 'aiLabDecChoiceIqro4',
      iqro_5_6: 'aiLabDecChoiceIqro56',
      mushaf_quran: 'aiLabDecChoiceMushaf',
      izhar_halqi: 'aiLabDecChoiceIzharHalqi',
      idgham: 'aiLabDecChoiceIdgham',
      iqlab: 'aiLabDecChoiceIqlab',
      ikhfa_haqiqi: 'aiLabDecChoiceIkhfaHaqiqi',
      mad_waqaf: 'aiLabDecChoiceMadWaqaf',
      pemula_dasar: 'aiLabDecChoiceBeginner',
      menengah_lancar: 'aiLabDecChoiceIntermediate',
      mahir_tajwid: 'aiLabDecChoiceAdvancedTajwid',
      lainnya: 'aiLabDecChoiceOther',
      other: 'aiLabDecChoiceOther',
      option_a: 'aiLabDecChoiceOptionA',
    };
    const key = knownMap[normalized];
    if (key) {
      return t(key);
    }
    return rawKey.replace(/_/g, ' ');
  };

  useEffect(() => {
    if (!results) {
      setTranslatedLegend({});
      setTranslatedChoices({});
      return;
    }
    const payload: Record<string, string> = {};
    for (const [qKey, ans] of Object.entries(results) as Array<[string, DecisionAnswerResult]>) {
      if (ans.legend) {
        for (const [lvlIdx, desc] of Object.entries(ans.legend)) {
          payload[`legend::${qKey}::${lvlIdx}`] = desc;
        }
      }
      if (ans.type === 'choice') {
        const optionKeys = new Set<string>(Object.keys(ans.probabilities || {}));
        if (ans.choice) optionKeys.add(ans.choice);
        for (const optKey of optionKeys) {
          payload[`choice::${qKey}::${optKey}`] = getStaticChoiceLabel(optKey);
        }
      }
    }
    if (Object.keys(payload).length === 0) return;

    let cancelled = false;
    translateTexts(payload, activeLanguageName)
      .then((tr) => {
        if (cancelled || !tr) return;
        const nextLegend: Record<string, Record<string, string>> = {};
        const nextChoices: Record<string, Record<string, string>> = {};
        for (const [compound, val] of Object.entries(tr)) {
          const [kind, qKey, subKey] = compound.split('::');
          if (kind === 'legend') {
            if (!nextLegend[qKey]) nextLegend[qKey] = {};
            nextLegend[qKey][subKey] = val;
          } else if (kind === 'choice') {
            if (!nextChoices[qKey]) nextChoices[qKey] = {};
            nextChoices[qKey][subKey] = val;
          }
        }
        setTranslatedLegend(nextLegend);
        setTranslatedChoices(nextChoices);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [results, activeLanguageName]);

  const handlePresetChange = (next: PresetId) => {
    setPreset(next);
    setInputText(presetSamples[next].sampleInput);
    setResults(null);
    setTranslatedLegend({});
    setTranslatedChoices({});
    setError(null);
  };

  const getQuestionTitle = (qKey: string): string => {
    const map: Record<string, string> = {
      ready_next_level: t('aiLabDecQuestionReadyNext'),
      recommended_volume: t('aiLabDecQuestionRecVolume'),
      fluency_rubric: t('aiLabDecQuestionFluencyRubric'),
      needs_tajwid_correction: t('aiLabDecQuestionNeedsTajwid'),
      primary_tajwid_topic: t('aiLabDecQuestionPrimaryTopic'),
      tajwid_quality: t('aiLabDecQuestionTajwidQuality'),
      yes_no_check: t('aiLabDecQuestionCustomCheck'),
      category_sort: t('aiLabDecQuestionCustomCategory'),
      rubric_score: t('aiLabDecQuestionCustomRubric'),
    };
    return map[qKey] || qKey.replace(/_/g, ' ');
  };

  const buildQuestions = (): Record<string, DecisionQuestionInput> => {
    if (preset === 'placement') {
      return {
        ready_next_level: {
          type: 'noul',
          instructions:
            'Does the learner show sufficient mastery of foundational vowels and elongated mad to practice Sukun and Tanwin?',
          criteria: {
            true_description: 'Has mastered basic connected letters and short/long vowels accurately.',
            false_description: 'Still struggles with basic single letters or Fathah/Kasrah/Dhammah.',
          },
        },
        recommended_volume: {
          type: 'choice',
          instructions: 'Which Iqro or Quran study stage best fits this learner right now?',
          criteria: {
            iqro_1: 'Single Hijaiyah letters with Fathah vowel',
            iqro_2_3: 'Connected letters, Kasrah, Dhammah, and Mad Thobi-i',
            iqro_4: 'Tanwin, Sukun, Qalqalah, and Nun/Mim Sukun introduction',
            iqro_5_6: 'Tasydid, Waqaf, complete Tajwid rules, and Gharib',
            mushaf_quran: 'Fluent Juz Amma and Mushaf tilawah practice',
            other: 'Needs non-curriculum guidance or clarification',
          },
        },
        fluency_rubric: {
          type: 'score',
          instructions: 'Rate the current reading readiness and consistency based on the observation.',
          criteria: [
            t('aiLabDecPlacementScore1'),
            t('aiLabDecPlacementScore2'),
            t('aiLabDecPlacementScore3'),
            t('aiLabDecPlacementScore4'),
          ],
        },
      };
    }

    if (preset === 'tajwid') {
      return {
        needs_tajwid_correction: {
          type: 'noul',
          instructions:
            'Does the recitation note indicate an actual tajwid rule mistake that requires teacher correction?',
          criteria: {
            true_description: 'A specific tajwid rule like Iqlab, Idgham, Ikhfa, or Mad is mispronounced.',
            false_description: 'All described rules are pronounced accurately.',
          },
        },
        primary_tajwid_topic: {
          type: 'choice',
          instructions: 'Which tajwid rule needs primary attention according to the note?',
          criteria: {
            izhar_halqi: 'Clear pronunciation of Nun Sukun/Tanwin before throat letters',
            idgham: 'Merging Nun Sukun/Tanwin into ي ن م و ل ر',
            iqlab: 'Converting Nun Sukun/Tanwin before Ba into nasalized Mim',
            ikhfa_haqiqi: 'Concealing Nun Sukun/Tanwin with nasalization before 15 letters',
            mad_waqaf: 'Elongation counts and stopping rules',
            other: 'General makhraj or unrelated note',
          },
        },
        tajwid_quality: {
          type: 'score',
          instructions: 'Evaluate the overall tajwid accuracy described in the submission.',
          criteria: [
            t('aiLabDecTajwidScore1'),
            t('aiLabDecTajwidScore2'),
            t('aiLabDecTajwidScore3'),
            t('aiLabDecTajwidScore4'),
          ],
        },
      };
    }

    const choiceEntries: Record<string, string> = {};
    for (const line of customChoicesRaw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const idx = trimmed.indexOf(':');
      if (idx > 0) {
        const key = trimmed.slice(0, idx).trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_');
        const desc = trimmed.slice(idx + 1).trim();
        if (key) choiceEntries[key] = desc;
      } else {
        const key = trimmed.toLowerCase().replace(/[^a-z0-9_]+/g, '_');
        if (key) choiceEntries[key] = trimmed;
      }
    }
    if (Object.keys(choiceEntries).length < 2) {
      choiceEntries.option_a = 'First category';
      choiceEntries.other = 'Other category';
    }

    const scoreLevels = customScoreRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const validScores =
      scoreLevels.length >= 2
        ? scoreLevels
        : ['Foundational', 'Developing', 'Excellent'];

    return {
      yes_no_check: {
        type: 'noul',
        instructions: customNoulPrompt.trim() || 'Does this submission meet the readiness standard?',
      },
      category_sort: {
        type: 'choice',
        instructions: 'Classify the input into the best-matching category.',
        criteria: choiceEntries,
      },
      rubric_score: {
        type: 'score',
        instructions: 'Rate the input along the ordered rubric from lowest to highest.',
        criteria: validScores,
      },
    };
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    if (!isGoogleUser) {
      setError(t('aiLabGoogleLoginRequired'));
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const questions = buildQuestions();
      const response = await runGeminiDecisions({
        input: inputText.trim(),
        questions,
        authMode,
      });
      setResults(response.answers);
    } catch (err: any) {
      setError(formatGeminiUiError(err, isGoogleUser, t, t('aiLabDecError')));
    } finally {
      setIsLoading(false);
    }
  };

  const getChoiceDisplayLabel = (qKey: string, optKey?: string): string => {
    if (!optKey) return '';
    return translatedChoices[qKey]?.[optKey] || getStaticChoiceLabel(optKey);
  };

  const buildReadableSummary = (resMap: Record<string, DecisionAnswerResult>): string => {
    return (Object.entries(resMap) as Array<[string, DecisionAnswerResult]>)
      .map(([k, ans]) => {
        const title = getQuestionTitle(k);
        if (ans.type === 'noul') {
          const verdict = (ans.noul ?? 0) >= 0.5 ? t('aiLabDecYes') : t('aiLabDecNotYet');
          return `${title}: ${verdict} (${t('aiLabDecProbYes')} ${Math.round((ans.noul ?? 0) * 100)}%, ${t('aiLabDecConfidence', { pct: Math.round((ans.confidence ?? 0) * 100) })})`;
        }
        if (ans.type === 'choice') {
          return `${title}: ${getChoiceDisplayLabel(k, ans.choice)} (${Math.round((ans.confidence ?? 0) * 100)}%)`;
        }
        const maxIdx = Math.max(1, Object.keys(ans.legend || {}).length - 1);
        return `${title}: ${ans.score?.toFixed(2)} / ${maxIdx}`;
      })
      .join('. ');
  };

  const handleSaveEvaluation = async () => {
    if (!results) return;
    setIsSaving(true);
    try {
      const summaryText = buildReadableSummary(results).replace(/\. /g, '\n');
      await onSaveNote(
        'decision',
        presetSamples[preset].label,
        `${inputText.slice(0, 180)}\n${summaryText}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleListenResults = () => {
    if (!results) return;
    const speechText = `${t('aiLabDecResultsHeading')}. ${buildReadableSummary(results)}`;
    void speakWithWebSpeech({
      text: speechText.slice(0, 600),
      lang: mapLanguageToBcp47(currentLanguage),
      isArabic: currentLanguage === 'ar',
    });
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-5">
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap gap-2">
          {(['placement', 'tajwid', 'custom'] as PresetId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => handlePresetChange(id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition min-h-[40px] ${
                preset === id
                  ? 'bg-emerald-dark text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {presetSamples[id].label}
            </button>
          ))}
        </div>

        <form onSubmit={handleEvaluate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              {t('aiLabDecInputLabel')}
            </label>
            <textarea
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-dark"
              placeholder={t('aiLabDecInputPlaceholder')}
            />
          </div>

          {preset === 'custom' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {t('aiLabDecCustomNoulLabel')}
                </label>
                <textarea
                  rows={4}
                  value={customNoulPrompt}
                  onChange={(e) => setCustomNoulPrompt(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {t('aiLabDecCustomChoicesLabel')}
                </label>
                <textarea
                  rows={4}
                  value={customChoicesRaw}
                  onChange={(e) => setCustomChoicesRaw(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {t('aiLabDecCustomScoreLabel')}
                </label>
                <textarea
                  rows={4}
                  value={customScoreRaw}
                  onChange={(e) => setCustomScoreRaw(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('aiLabDecEnginePrefix')} <span className="font-semibold">gemini-decision-1</span>{' '}
              {t('aiLabDecEngineSuffix')}
            </p>
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="px-5 py-2.5 rounded-xl bg-emerald-dark text-white font-bold text-sm hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-2 min-h-[44px]"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Scale size={18} />}
              <span>{isLoading ? t('aiLabDecEvaluatingBtn') : t('aiLabDecEvaluateBtn')}</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {results && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-600" />
              <span>{t('aiLabDecResultsHeading')}</span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleListenResults}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Volume2 size={14} />
                <span>{t('aiLabDecListenResult')}</span>
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveEvaluation()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100"
              >
                <BookmarkPlus size={14} />
                <span>{isSaving ? t('aiLabBtnSaving') : t('aiLabDecSaveResultBtn')}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.entries(results) as Array<[string, DecisionAnswerResult]>).map(([qKey, ans]) => (
              <div
                key={qKey}
                className="bg-white dark:bg-dark-blue-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-emerald-dark dark:text-emerald-light">
                    {getQuestionTitle(qKey)}
                  </span>
                  {typeof ans.confidence === 'number' && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {t('aiLabDecConfidence', { pct: Math.round(ans.confidence * 100) })}
                    </span>
                  )}
                </div>

                {ans.type === 'noul' && typeof ans.noul === 'number' && (
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">
                        {ans.noul >= 0.5 ? t('aiLabDecYes') : t('aiLabDecNotYet')}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {t('aiLabDecProbYes')} = {Math.round(ans.noul * 100)}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${Math.round(ans.noul * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {ans.type === 'choice' && ans.probabilities && (
                  <div className="space-y-2">
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      {t('aiLabDecChoiceLabel')}{' '}
                      <span className="text-emerald-dark dark:text-emerald-light">
                        {getChoiceDisplayLabel(qKey, ans.choice)}
                      </span>
                    </p>
                    <div className="space-y-1.5">
                      {(Object.entries(ans.probabilities) as Array<[string, number]>)
                        .sort(([, a], [, b]) => b - a)
                        .map(([opt, prob]) => (
                          <div key={opt} className="space-y-0.5">
                            <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                              <span className="font-medium">{getChoiceDisplayLabel(qKey, opt)}</span>
                              <span>{Math.round(prob * 100)}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  opt === ans.choice ? 'bg-emerald-600' : 'bg-slate-400'
                                }`}
                                style={{ width: `${Math.round(prob * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {ans.type === 'score' && typeof ans.score === 'number' && (
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">
                        {ans.score.toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-500">
                        {t('aiLabDecScaleRange', {
                          max: Math.max(1, Object.keys(ans.legend || {}).length - 1),
                        })}
                      </span>
                    </div>
                    {ans.probabilities && ans.legend && (
                      <div className="space-y-1.5">
                        {(Object.entries(ans.legend) as Array<[string, string]>).map(([lvlIdx, desc]) => {
                          const p = ans.probabilities?.[lvlIdx] ?? 0;
                          const displayDesc = translatedLegend[qKey]?.[lvlIdx] || desc;
                          return (
                            <div key={lvlIdx} className="text-[11px] space-y-0.5">
                              <div className="flex justify-between gap-2 text-slate-600 dark:text-slate-300">
                                <span className="truncate" title={displayDesc}>
                                  {lvlIdx}. {displayDesc}
                                </span>
                                <span className="shrink-0 font-semibold">{Math.round(p * 100)}%</span>
                              </div>
                              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-amber-500 rounded-full"
                                  style={{ width: `${Math.round(p * 100)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DecisionsPanel;
