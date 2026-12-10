import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Heart,
  HeartHandshake,
  Loader2,
  Mail,
  Send,
  Star,
} from 'lucide-react';
import { TranslationKeys, useTranslation } from '../contexts/LanguageContext';
import {
  fetchReviewStats,
  getCachedReviewStats,
  REVIEW_STATS_UPDATED_EVENT,
  ReviewStats,
  submitAppReview,
} from '../services/reviewService';
import { triggerHaptic } from '../utils/haptics';

const REVIEW_RECIPIENT_EMAIL = 'hijr.time+iqro@gmail.com';

interface OptionItem {
  value: string;
  labelKey: TranslationKeys;
}

const DEVICE_OPTIONS: OptionItem[] = [
  { value: 'smartphone', labelKey: 'reviewDeviceSmartphone' as TranslationKeys },
  { value: 'tablet', labelKey: 'reviewDeviceTablet' as TranslationKeys },
  { value: 'desktop', labelKey: 'reviewDeviceDesktop' as TranslationKeys },
  { value: 'laptop', labelKey: 'reviewDeviceLaptop' as TranslationKeys },
  { value: 'other', labelKey: 'reviewOptionOther' as TranslationKeys },
];

const OS_OPTIONS: OptionItem[] = [
  { value: 'android', labelKey: 'reviewOsAndroid' as TranslationKeys },
  { value: 'iOS', labelKey: 'reviewOsIos' as TranslationKeys },
  { value: 'windows', labelKey: 'reviewOsWindows' as TranslationKeys },
  { value: 'Linux', labelKey: 'reviewOsLinux' as TranslationKeys },
  { value: 'other', labelKey: 'reviewOptionOther' as TranslationKeys },
];

const BROWSER_OPTIONS: OptionItem[] = [
  { value: 'chrome', labelKey: 'reviewBrowserChrome' as TranslationKeys },
  { value: 'Firefox', labelKey: 'reviewBrowserFirefox' as TranslationKeys },
  { value: 'safari', labelKey: 'reviewBrowserSafari' as TranslationKeys },
  { value: 'other', labelKey: 'reviewOptionOther' as TranslationKeys },
];

const QUALITY_OPTIONS: OptionItem[] = [
  { value: 'poor', labelKey: 'reviewRatingPoor' as TranslationKeys },
  { value: 'simple', labelKey: 'reviewRatingSimple' as TranslationKeys },
  { value: 'good', labelKey: 'reviewRatingGood' as TranslationKeys },
  { value: 'very_good', labelKey: 'reviewRatingVeryGood' as TranslationKeys },
];

const SURVEY_TOPIC_OPTIONS: OptionItem[] = [
  { value: 'auto_tts', labelKey: 'reviewTopicAutoTts' as TranslationKeys },
  { value: 'ai_recitation', labelKey: 'reviewTopicAiAnalysis' as TranslationKeys },
  { value: 'quran_display', labelKey: 'reviewTopicQuranDisplay' as TranslationKeys },
  { value: 'other', labelKey: 'reviewOptionOther' as TranslationKeys },
];

const Review: React.FC = () => {
  const { t, isRTL } = useTranslation();

  const [reviewerName, setReviewerName] = useState('');
  const [devices, setDevices] = useState<string[]>([]);
  const [otherDevice, setOtherDevice] = useState('');
  const [osList, setOsList] = useState<string[]>([]);
  const [otherOs, setOtherOs] = useState('');
  const [browsers, setBrowsers] = useState<string[]>([]);
  const [otherBrowser, setOtherBrowser] = useState('');
  const [designRatings, setDesignRatings] = useState<string[]>([]);
  const [materialRatings, setMaterialRatings] = useState<string[]>([]);
  const [surveyTopics, setSurveyTopics] = useState<string[]>([]);
  const [otherSurveyTopic, setOtherSurveyTopic] = useState('');
  const [starRating, setStarRating] = useState<number>(5);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [feedback, setFeedback] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastMailtoHref, setLastMailtoHref] = useState<string>('');
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(() =>
    getCachedReviewStats()
  );

  useEffect(() => {
    let active = true;
    void fetchReviewStats().then((stats) => {
      if (active && stats) setReviewStats(stats);
    });
    const onStatsUpdated = (evt: Event) => {
      const detail = (evt as CustomEvent<ReviewStats>).detail;
      if (detail) setReviewStats(detail);
    };
    window.addEventListener(REVIEW_STATS_UPDATED_EVENT, onStatsUpdated);
    return () => {
      active = false;
      window.removeEventListener(REVIEW_STATS_UPDATED_EVENT, onStatsUpdated);
    };
  }, []);

  const toggleItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    triggerHaptic('tap');
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const formatSelection = (
    values: string[],
    options: OptionItem[],
    otherText?: string
  ): string => {
    if (values.length === 0) return '-';
    return values
      .map((val) => {
        if (val === 'other' && otherText?.trim()) {
          return `${t('reviewOptionOther' as TranslationKeys)}: ${otherText.trim()}`;
        }
        const match = options.find((o) => o.value === val);
        return match ? t(match.labelKey) : val;
      })
      .join(', ');
  };

  const emailMailtoHref = useMemo(() => {
    const subject = `Review Aplikasi IQRO QURAN - ${reviewerName.trim() || 'User'} (${starRating}/5)`;
    const lines = [
      'IQRO QURAN - App Review & Survey Submission',
      '----------------------------------------',
      `${t('reviewNameLabel' as TranslationKeys)}: ${reviewerName.trim() || '-'}`,
      `${t('reviewDeviceLabel' as TranslationKeys)}: ${formatSelection(devices, DEVICE_OPTIONS, otherDevice)}`,
      `${t('reviewOsLabel' as TranslationKeys)}: ${formatSelection(osList, OS_OPTIONS, otherOs)}`,
      `${t('reviewBrowserLabel' as TranslationKeys)}: ${formatSelection(browsers, BROWSER_OPTIONS, otherBrowser)}`,
      `${t('reviewDesignLabel' as TranslationKeys)}: ${formatSelection(designRatings, QUALITY_OPTIONS)}`,
      `${t('reviewMaterialLabel' as TranslationKeys)}: ${formatSelection(materialRatings, QUALITY_OPTIONS)}`,
      `${t('reviewSurveyTopicsLabel' as TranslationKeys)}: ${formatSelection(surveyTopics, SURVEY_TOPIC_OPTIONS, otherSurveyTopic)}`,
      `${t('reviewStarRatingLabel' as TranslationKeys)}: ${starRating} / 5`,
      `${t('reviewFeedbackLabel' as TranslationKeys)}: ${feedback.trim() || '-'}`,
    ];
    return `mailto:${REVIEW_RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(lines.join('\n'))}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    reviewerName,
    devices,
    otherDevice,
    osList,
    otherOs,
    browsers,
    otherBrowser,
    designRatings,
    materialRatings,
    surveyTopics,
    otherSurveyTopic,
    starRating,
    feedback,
    t,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = reviewerName.trim();
    if (!cleanName) {
      setFormError(t('reviewNameRequiredErr' as TranslationKeys));
      triggerHaptic('error');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitAppReview({
        reviewerName: cleanName,
        devices,
        otherDevice,
        osList,
        otherOs,
        browsers,
        otherBrowser,
        designRatings,
        materialRatings,
        surveyTopics,
        otherSurveyTopic,
        starRating,
        feedback,
      });
      setReviewStats(result.stats);
      setLastMailtoHref(emailMailtoHref);
      setSubmitted(true);
      triggerHaptic('success');

      // Trigger device mail client handoff cleanly without window.open/window.alert
      const link = document.createElement('a');
      link.href = emailMailtoHref;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setFormError(t('reviewSubmitErrorMsg' as TranslationKeys));
      triggerHaptic('error');
    } finally {
      setSubmitting(false);
    }
  };

  const renderCheckList = (
    groupLabel: string,
    options: OptionItem[],
    selected: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    otherValue?: string,
    setOtherValue?: React.Dispatch<React.SetStateAction<string>>,
    otherPlaceholder?: string
  ) => (
    <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
          {groupLabel}
        </p>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {t('reviewMultiSelectHint' as TranslationKeys)}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {options.map((opt) => {
          const checked = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggleItem(setter, opt.value)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-2 text-start transition min-h-[44px] ${
                checked
                  ? 'border-emerald-dark bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-bold'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-dark-blue text-slate-700 dark:text-slate-200 hover:border-emerald-dark/40'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition ${
                  checked
                    ? 'bg-emerald-dark border-emerald-dark text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                }`}
              >
                {checked && <Check size={14} strokeWidth={3} />}
              </span>
              <span className="text-sm leading-snug">{t(opt.labelKey)}</span>
            </button>
          );
        })}
      </div>

      {selected.includes('other') && setOtherValue && (
        <div className="pt-1">
          <input
            type="text"
            maxLength={160}
            value={otherValue || ''}
            onChange={(e) => setOtherValue(e.target.value)}
            placeholder={otherPlaceholder || t('reviewOtherPlaceholder' as TranslationKeys)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-dark-blue text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
          />
        </div>
      )}
    </div>
  );

  const displayedStars = hoveredStar || starRating;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="max-w-3xl mx-auto space-y-5 pb-12 animate-in fade-in duration-300"
    >
      {/* Back to Dashboard */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          onClick={() => triggerHaptic('tap')}
          className="inline-flex items-center gap-2 text-sm font-bold text-emerald-dark dark:text-emerald-light hover:underline min-h-[40px]"
        >
          <ArrowLeft size={17} className={isRTL ? 'rotate-180' : ''} />
          <span>{t('backToDashboard' as TranslationKeys)}</span>
        </Link>

        {reviewStats && reviewStats.reviewCount > 0 && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700 text-xs font-extrabold text-amber-800 dark:text-amber-300 tabular-nums">
            <Star size={14} className="fill-amber-400 text-amber-500 shrink-0" />
            <span>
              {reviewStats.averageRating.toFixed(1)} / 5 ({reviewStats.reviewCount})
            </span>
          </div>
        )}
      </div>

      {/* Google Form Style Top Banner */}
      <div className="bg-white dark:bg-dark-blue-card rounded-2xl shadow-md border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="h-3 bg-gradient-to-r from-emerald-dark via-[#0d9488] to-[#D4AF37]" />
        <div className="p-5 sm:p-7 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-dark dark:text-emerald-light">
            <ClipboardCheck size={16} />
            <span>{t('reviewFormBadge' as TranslationKeys)}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
            {t('reviewPageTitle' as TranslationKeys)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('reviewPageSubtitle' as TranslationKeys)}
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-6 sm:p-8 shadow-md border-2 border-emerald-300 dark:border-emerald-700 space-y-5 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
            <CheckCircle2 size={30} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-emerald-dark dark:text-white">
              {t('reviewThankYouMessage' as TranslationKeys)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              {t('reviewSubmittedSubnote' as TranslationKeys)}
            </p>
          </div>

          {lastMailtoHref && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <a
                href={lastMailtoHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-dark hover:opacity-95 text-white text-sm font-bold shadow-sm min-h-[44px]"
              >
                <Mail size={16} />
                <span>{t('reviewSendEmailBtn' as TranslationKeys)}</span>
              </a>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-bold min-h-[44px]"
              >
                <span>{t('reviewSubmitAnotherBtn' as TranslationKeys)}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Name */}
          <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-2">
            <label
              htmlFor="review-name-input"
              className="block text-sm sm:text-base font-bold text-slate-900 dark:text-white"
            >
              {t('reviewNameLabel' as TranslationKeys)} <span className="text-rose-500">*</span>
            </label>
            <input
              id="review-name-input"
              type="text"
              required
              maxLength={120}
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder={t('reviewNamePlaceholder' as TranslationKeys)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-dark-blue text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark min-h-[44px]"
            />
          </div>

          {/* 2. Device */}
          {renderCheckList(
            t('reviewDeviceLabel' as TranslationKeys),
            DEVICE_OPTIONS,
            devices,
            setDevices,
            otherDevice,
            setOtherDevice
          )}

          {/* 3. OS */}
          {renderCheckList(
            t('reviewOsLabel' as TranslationKeys),
            OS_OPTIONS,
            osList,
            setOsList,
            otherOs,
            setOtherOs
          )}

          {/* 4. Browser */}
          {renderCheckList(
            t('reviewBrowserLabel' as TranslationKeys),
            BROWSER_OPTIONS,
            browsers,
            setBrowsers,
            otherBrowser,
            setOtherBrowser
          )}

          {/* 5. UI Design Rating */}
          {renderCheckList(
            t('reviewDesignLabel' as TranslationKeys),
            QUALITY_OPTIONS,
            designRatings,
            setDesignRatings
          )}

          {/* 6. Learning Material Rating */}
          {renderCheckList(
            t('reviewMaterialLabel' as TranslationKeys),
            QUALITY_OPTIONS,
            materialRatings,
            setMaterialRatings
          )}

          {/* 7. Additional Survey Suggestions */}
          {renderCheckList(
            t('reviewSurveyTopicsLabel' as TranslationKeys),
            SURVEY_TOPIC_OPTIONS,
            surveyTopics,
            setSurveyTopics,
            otherSurveyTopic,
            setOtherSurveyTopic
          )}

          {/* 8. Star Rating (1–5) */}
          <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {t('reviewStarRatingLabel' as TranslationKeys)} <span className="text-rose-500">*</span>
              </p>
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-300 tabular-nums">
                {starRating} / 5
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= displayedStars;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(0)}
                    onClick={() => {
                      triggerHaptic('tap');
                      setStarRating(star);
                    }}
                    aria-label={`${star} / 5`}
                    aria-pressed={starRating === star}
                    className="p-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/30 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
                  >
                    <Star
                      size={28}
                      className={`transition-transform ${
                        active
                          ? 'fill-amber-400 text-amber-500 scale-110'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('reviewStarRatingHint' as TranslationKeys)}
            </p>
          </div>

          {/* 9. Final Feedback & Suggestions */}
          <div className="bg-white dark:bg-dark-blue-card rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 space-y-2">
            <label
              htmlFor="review-feedback-input"
              className="block text-sm sm:text-base font-bold text-slate-900 dark:text-white"
            >
              {t('reviewFeedbackLabel' as TranslationKeys)}
            </label>
            <textarea
              id="review-feedback-input"
              rows={4}
              maxLength={2000}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={t('reviewFeedbackPlaceholder' as TranslationKeys)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-dark-blue text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-dark"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm font-semibold"
            >
              {formError}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-emerald-dark hover:opacity-95 disabled:opacity-60 text-white font-black text-base shadow-md transition min-h-[52px]"
          >
            {submitting ? (
              <Loader2 size={20} className="animate-spin shrink-0" />
            ) : (
              <Send size={18} className="shrink-0" />
            )}
            <span>{t('reviewSubmitBtn' as TranslationKeys)}</span>
          </button>
        </form>
      )}

      {/* Donation Callout Below Feedback Form */}
      <div className="rounded-2xl bg-[#4f1d7a] text-white p-5 sm:p-6 shadow-md border border-[#6b21a8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <HeartHandshake className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base font-bold leading-snug text-white">
            {t('reviewDonationPrompt' as TranslationKeys)}
          </p>
        </div>
        <Link
          to="/donation?tab=socialbuzz"
          onClick={() => triggerHaptic('tap')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#3b125c] font-black text-sm shadow-sm transition shrink-0 min-h-[44px]"
        >
          <Heart size={16} className="shrink-0" />
          <span>{t('reviewDonationBtn' as TranslationKeys)}</span>
        </Link>
      </div>
    </div>
  );
};

export default Review;
