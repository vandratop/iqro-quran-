import React, { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { Download, X, Loader2, Award, User } from 'lucide-react';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import CertificateGenerator from '../components/certificate/CertificateGenerator';
import { CertificateData } from '../types';
import { useIqroScores } from '../hooks/useIqroScores';
import { iqroData } from '../data/iqroData';
import { applyExportTypographyFixes, waitForExportFonts } from '../utils/html2canvasExport';

const CertificatePage: React.FC = () => {
  const { levelNumber, score: scoreParam, userName: userNameParam } = useParams<{
    levelNumber: string;
    score?: string;
    userName?: string;
  }>();
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();
  const { getLevelSummary } = useIqroScores();
  const certificateRef = useRef<HTMLDivElement>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [userName, setUserName] = useState<string>(
    userNameParam || t('defaultIqroUser' as TranslationKeys)
  );

  const numericLevel = parseInt(levelNumber || '1', 10) || 1;
  const levelObj = iqroData.find((l) => l.level === numericLevel);
  const levelSummary = getLevelSummary(numericLevel, levelObj?.sections.length || 30);

  const totalPages = levelObj?.sections.length || 30;
  const allExamsDone = totalPages > 0 && levelSummary.examPagesScored >= totalPages;

  const parsedParamScore = scoreParam ? parseInt(scoreParam, 10) : NaN;
  const score = Number.isFinite(parsedParamScore)
    ? parsedParamScore
    : levelSummary.totalScoring;
  const levelTitle = `${levelNumber}`;

  const getBadge = (s: number): 'gold' | 'silver' | 'bronze' | null => {
    if (s >= 90) return 'gold';
    if (s >= 70) return 'silver';
    if (s >= 50) return 'bronze';
    return null;
  };
  const badge = getBadge(score);

  const certificateData: CertificateData & {
    practiceAvg?: number;
    examAvg?: number;
  } = {
    userName,
    levelTitle,
    score,
    practiceAvg: levelSummary.avgPracticeScore,
    examAvg: levelSummary.avgExamScore,
    badge,
    date: new Date().toISOString(),
    appLanguage: currentLanguage,
  };

  const handleDownloadCertificate = async () => {
    if (!certificateRef.current || !allExamsDone) return;

    setIsGenerating(true);
    try {
      await waitForExportFonts();
      certificateRef.current.style.display = 'block';
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#fdfbf7',
        logging: false,
        onclone: (clonedDoc) => {
          applyExportTypographyFixes(clonedDoc, '[data-export-root="certificate"]', true);
        },
      });
      certificateRef.current.style.display = 'none';

      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `IQRO_QURAN_Certificate_Vol_${levelNumber}_Score_${score}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error generating certificate:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-emerald-600 font-bold min-h-[44px] min-w-[44px] px-2 py-1"
        aria-label={t('cancel' as TranslationKeys)}
      >
        <X size={20} /> {t('cancel' as TranslationKeys)}
      </button>

      <div className="text-center">
        <h1 className="text-3xl font-black mb-2 flex items-center justify-center gap-2">
          <Award size={32} className="text-gold-dark" />{' '}
          {t('sertifikatKelulusanIqro' as TranslationKeys)}
        </h1>
        <p className="text-slate-500">
          {t('certificateInstruction' as TranslationKeys)}
        </p>
      </div>

      <div className="bg-white dark:bg-dark-blue-card rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-100 dark:border-slate-700 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {t('iqroLevel' as TranslationKeys)} {levelNumber}
          </p>
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
            {t('scoringTotalLabel' as TranslationKeys)}: {score}%
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {t('scoringPracticeCol' as TranslationKeys)}: {levelSummary.avgPracticeScore}%
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t('scoringExamCol' as TranslationKeys)}: {levelSummary.avgExamScore}%
            </span>
            {badge && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-gold-dark font-bold uppercase">
                  {t('badge' as TranslationKeys)}: {badge}
                </span>
              </>
            )}
          </div>
        </div>

        {!allExamsDone && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 text-xs sm:text-sm font-bold space-y-1 text-center">
            <p>{t('examCertGateBlocked' as TranslationKeys)}</p>
            <p className="text-xs font-semibold tabular-nums">
              {t('examCertProgressSummary' as TranslationKeys, {
                done: levelSummary.examPagesScored,
                total: totalPages,
              })}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <label
            htmlFor="user-name-input"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2"
          >
            <User size={16} />{' '}
            {t('enterYourNameForCertificate' as TranslationKeys)}
          </label>
          <input
            id="user-name-input"
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder={t('yourName' as TranslationKeys)}
            className="w-full p-3 bg-gray-100 dark:bg-dark-blue border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-emerald-dark"
            aria-label={t('enterYourNameForCertificate' as TranslationKeys)}
          />
        </div>

        <button
          onClick={handleDownloadCertificate}
          className={`w-full font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 mt-6 transition min-h-[44px] ${
            allExamsDone
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
          }`}
          disabled={isGenerating || !userName || !allExamsDone}
          aria-label={t('downloadCertificate' as TranslationKeys)}
        >
          {isGenerating ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Download size={20} />
          )}{' '}
          {t('downloadCertificate' as TranslationKeys)}
        </button>
      </div>

      {/* Off-screen canvas target for IQRO QURAN Certificate PNG export */}
      <div
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          zIndex: -1,
        }}
      >
        <CertificateGenerator
          certificateRef={certificateRef}
          data={certificateData}
          userNameInput={userName}
        />
      </div>
    </div>
  );
};

export default CertificatePage;