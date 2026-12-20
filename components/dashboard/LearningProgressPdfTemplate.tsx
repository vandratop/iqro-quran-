import React, { forwardRef } from 'react';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext';
import { EXPORT_SAFE_SANS_FONT } from '../../utils/html2canvasExport';

export interface IqroLevelReportItem {
  level: number;
  name: string;
  percentage: number;
  completedItems: number;
  totalItems: number;
}

export interface LearningProgressReportData {
  studentName: string;
  generatedDateLabel: string;
  achievementLabel: string;
  overallIqroPercent: number;
  iqroLevels: IqroLevelReportItem[];
  readSurahLabels: string[];
  totalSurahsRead: number;
  totalSurahs: number;
  surahCompletionPercentage: number;
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  dailyGoalSummary: string;
  quizTotalXp: number;
}

interface Props {
  data: LearningProgressReportData;
}

const LearningProgressPdfTemplate = forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
  const { t, isRTL } = useTranslation();

  const getStatusMeta = (item: IqroLevelReportItem) => {
    if (item.totalItems === 0) {
      return {
        label: t('pdfStatusComingSoon' as TranslationKeys),
        bg: '#f1f5f9',
        color: '#475569',
        border: '#cbd5e1',
      };
    }
    if (item.percentage >= 100) {
      return {
        label: t('pdfStatusCompleted' as TranslationKeys),
        bg: '#ecfdf5',
        color: '#047857',
        border: '#a7f3d0',
      };
    }
    if (item.percentage > 0) {
      return {
        label: t('pdfStatusInProgress' as TranslationKeys),
        bg: '#fffbeb',
        color: '#b45309',
        border: '#fde68a',
      };
    }
    return {
      label: t('pdfStatusNotStarted' as TranslationKeys),
      bg: '#f8fafc',
      color: '#64748b',
      border: '#e2e8f0',
    };
  };

  return (
    <div
      ref={ref}
      data-export-root="learning-progress"
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{
        width: '794px',
        backgroundColor: '#ffffff',
        color: '#0f172a',
        fontFamily: EXPORT_SAFE_SANS_FONT,
        letterSpacing: '0px',
        wordSpacing: 'normal',
        lineHeight: 1.45,
        padding: '36px 40px',
        boxSizing: 'border-box',
        border: '1px solid #e2e8f0',
      }}
    >
      {/* Top Accent Bar */}
      <div
        style={{
          height: '8px',
          width: '100%',
          background: 'linear-gradient(90deg, #036666 0%, #D4AF37 100%)',
          borderRadius: '6px',
          marginBottom: '24px',
        }}
      />

      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '16px',
          paddingBottom: '20px',
          borderBottom: '2px solid #e2e8f0',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '12px',
              fontWeight: 800,
              letterSpacing: '0px',
              textTransform: 'uppercase',
              color: '#036666',
              marginBottom: '6px',
            }}
          >
            IQRO Quran Digital
          </div>
          <h1
            style={{
              fontSize: '26px',
              fontWeight: 800,
              color: '#0f172a',
              margin: '0 0 6px 0',
              lineHeight: 1.2,
            }}
          >
            {t('pdfReportTitle' as TranslationKeys)}
          </h1>
          <p
            style={{
              fontSize: '13px',
              color: '#475569',
              margin: 0,
              lineHeight: 1.4,
            }}
          >
            {t('pdfReportSubtitle' as TranslationKeys)}
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: '12px',
            padding: '12px 16px',
            minWidth: '210px',
            textAlign: isRTL ? 'left' : 'right',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '2px' }}>
            {t('pdfGeneratedDateLabel' as TranslationKeys)}
          </div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
            {data.generatedDateLabel}
          </div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '4px' }}>
            {t('pdfAchievementBadgeLabel' as TranslationKeys)}
          </div>
          <span
            className="iqro-export-badge"
            style={{
              display: 'inline-block',
              backgroundColor: '#fef3c7',
              color: '#92400e',
              border: '1px solid #fcd34d',
              borderRadius: '999px',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: 800,
              lineHeight: 1.25,
            }}
          >
            {data.achievementLabel}
          </span>
        </div>
      </div>

      {/* Student Name Row */}
      {data.studentName.trim() !== '' && (
        <div
          style={{
            marginTop: '18px',
            backgroundColor: '#f0fdfa',
            border: '1px solid #99f6e4',
            borderRadius: '10px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#036666' }}>
            {t('pdfStudentLabel' as TranslationKeys)}
          </span>
          <span style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
            {data.studentName}
          </span>
        </div>
      )}

      {/* KPI Summary Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px',
          marginTop: '20px',
        }}
      >
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '6px' }}>
            {t('overallIqroProgress' as TranslationKeys)}
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#036666' }}>
            {data.overallIqroPercent}%
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '6px' }}>
            {t('surahsReadLabel' as TranslationKeys)}
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#036666' }}>
            {data.totalSurahsRead}
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>
              {' '}/ {data.totalSurahs} ({data.surahCompletionPercentage}%)
            </span>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '6px' }}>
            {t('currentStreakLabel' as TranslationKeys)}
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#b45309' }}>
            {data.currentStreak}{' '}
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>
              {t('daysSuffix' as TranslationKeys)}
            </span>
          </div>
          <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
            {t('longestStreakLabel' as TranslationKeys)}: {data.longestStreak} {t('daysSuffix' as TranslationKeys)}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '6px' }}>
            {t('pdfTotalXpLabel' as TranslationKeys)}
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a' }}>
            {data.quizTotalXp} <span style={{ fontSize: '12px', color: '#64748b' }}>XP</span>
          </div>
          <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
            {t('pdfDailyGoalLabel' as TranslationKeys)}: {data.dailyGoalSummary}
          </div>
        </div>
      </div>

      {/* Iqro 1 - 6 Breakdown Table */}
      <div style={{ marginTop: '24px' }}>
        <h2
          style={{
            fontSize: '15px',
            fontWeight: 800,
            color: '#0f172a',
            margin: '0 0 10px 0',
          }}
        >
          {t('pdfIqroBreakdownTitle' as TranslationKeys)}
        </h2>

        <div
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '140px 1fr 130px 140px',
              backgroundColor: '#036666',
              color: '#ffffff',
              padding: '10px 14px',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            <div>{t('pdfLevelColumn' as TranslationKeys)}</div>
            <div>{t('pdfProgressColumn' as TranslationKeys)}</div>
            <div>{t('itemsCompleted' as TranslationKeys)}</div>
            <div>{t('pdfStatusColumn' as TranslationKeys)}</div>
          </div>

          {data.iqroLevels.map((lvl, idx) => {
            const status = getStatusMeta(lvl);
            return (
              <div
                key={lvl.level}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr 130px 140px',
                  alignItems: 'center',
                  padding: '10px 14px',
                  backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                  borderTop: '1px solid #e2e8f0',
                  fontSize: '12px',
                }}
              >
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{lvl.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingInlineEnd: '14px' }}>
                  <div
                    style={{
                      flex: 1,
                      height: '8px',
                      backgroundColor: '#e2e8f0',
                      borderRadius: '999px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(0, lvl.percentage))}%`,
                        height: '100%',
                        backgroundColor: lvl.percentage >= 100 ? '#D4AF37' : '#036666',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                  <span style={{ fontWeight: 700, color: '#334155', minWidth: '38px' }}>
                    {lvl.percentage}%
                  </span>
                </div>
                <div style={{ color: '#475569', fontWeight: 600 }}>
                  {lvl.completedItems} / {lvl.totalItems}
                </div>
                <div>
                  <span
                    className="iqro-export-badge"
                    style={{
                      display: 'inline-block',
                      backgroundColor: status.bg,
                      color: status.color,
                      border: `1px solid ${status.border}`,
                      borderRadius: '999px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      lineHeight: 1.25,
                    }}
                  >
                    {status.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Surahs Read Section */}
      <div style={{ marginTop: '24px' }}>
        <h2
          style={{
            fontSize: '15px',
            fontWeight: 800,
            color: '#0f172a',
            margin: '0 0 10px 0',
          }}
        >
          {t('pdfSurahsSectionTitle' as TranslationKeys)} ({data.totalSurahsRead}/{data.totalSurahs})
        </h2>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px',
          }}
        >
          {data.readSurahLabels.length === 0 ? (
            <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
              {t('pdfNoSurahsReadYet' as TranslationKeys)}
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {data.readSurahLabels.map((label, index) => (
                <span
                  key={`${label}-${index}`}
                  style={{
                    display: 'inline-block',
                    backgroundColor: '#ffffff',
                    color: '#036666',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          marginTop: '28px',
          paddingTop: '14px',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px',
          color: '#64748b',
        }}
      >
        <span>{t('pdfFooterNote' as TranslationKeys)}</span>
        <span style={{ fontWeight: 700, color: '#036666' }}>IQRO Quran Digital V.3</span>
      </div>
    </div>
  );
});

LearningProgressPdfTemplate.displayName = 'LearningProgressPdfTemplate';

export default LearningProgressPdfTemplate;
