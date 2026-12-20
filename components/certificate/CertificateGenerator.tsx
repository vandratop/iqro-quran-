import React from 'react';
import { CertificateData } from '../../types';
import { useTranslation } from '../../contexts/LanguageContext';
import { Award } from 'lucide-react';
import certificateBgUrl from '../../src/assets/images/certificate_bg_1796435686013.jpg';
import { EXPORT_SAFE_SERIF_FONT, EXPORT_SAFE_ARABIC_FONT } from '../../utils/html2canvasExport';

interface CertificateGeneratorProps {
  data: CertificateData & {
    practiceAvg?: number;
    examAvg?: number;
    isSurahCertificate?: boolean;
  };
  certificateRef: React.RefObject<HTMLDivElement>;
  userNameInput: string;
}

const getBadgeIcon = (badge: 'gold' | 'silver' | 'bronze' | null) => {
  switch (badge) {
    case 'gold':
      return <Award size={36} fill="#FFD700" className="text-gold-light" style={{ display: 'inline-block', verticalAlign: 'middle' }} />;
    case 'silver':
      return <Award size={36} fill="#C0C0C0" className="text-slate-400" style={{ display: 'inline-block', verticalAlign: 'middle' }} />;
    case 'bronze':
      return <Award size={36} fill="#CD7F32" className="text-amber-700" style={{ display: 'inline-block', verticalAlign: 'middle' }} />;
    default:
      return null;
  }
};

const CertificateGenerator: React.FC<CertificateGeneratorProps> = ({ data, certificateRef, userNameInput }) => {
  const { t, currentLanguage, isRTL } = useTranslation();

  const currentLocaleDate = (() => {
    const locale = currentLanguage === 'id' ? 'id-ID' : currentLanguage === 'ar' ? 'ar-SA' : currentLanguage;
    try {
      return new Date(data.date).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return new Date(data.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }
  })();

  const hasArabicInTitle = /[\u0600-\u06FF]/.test(data.levelTitle || '');
  const displayName = (userNameInput || t('defaultIqroUser')).trim();

  return (
    <div
      ref={certificateRef}
      data-export-root="certificate"
      dir={isRTL ? 'rtl' : 'ltr'}
      className="certificate-template text-slate-900 text-center relative overflow-hidden"
      style={{
        width: '800px',
        height: '600px',
        backgroundColor: '#fdfbf7',
        padding: '76px 96px',
        boxSizing: 'border-box',
        fontFamily: EXPORT_SAFE_SERIF_FONT,
        letterSpacing: '0px',
        wordSpacing: 'normal',
        lineHeight: 1.4,
      }}
    >
      <img
        src={certificateBgUrl}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />
      <div
        className="relative z-10 h-full"
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '12px 16px',
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '6px' }}>
          <p
            style={{
              margin: '0 0 8px 0',
              fontSize: '15px',
              fontWeight: 600,
              color: '#036666',
              lineHeight: 1.4,
            }}
          >
            {t('certPraiseAllah')}
          </p>
          <h1
            style={{
              margin: 0,
              fontSize: '28px',
              fontWeight: 700,
              color: '#B8860B',
              lineHeight: 1.3,
              wordBreak: 'break-word',
            }}
          >
            {t('sertifikatKelulusanIqro')}
          </h1>
        </div>

        {/* Recipient & Achievement */}
        <div style={{ margin: '8px 0' }}>
          <p style={{ margin: '0 0 6px 0', fontSize: '15px', color: '#334155', lineHeight: 1.4 }}>
            {t('certAwardedTo')}
          </p>
          <p
            style={{
              margin: '0 0 12px 0',
              fontSize: displayName.length > 28 ? '22px' : '28px',
              fontWeight: 700,
              color: '#036666',
              lineHeight: 1.35,
              wordBreak: 'break-word',
            }}
          >
            {displayName}
          </p>
          <p style={{ margin: '0 0 6px 0', fontSize: '15px', color: '#334155', lineHeight: 1.4 }}>
            {t('certForCompleting')}
          </p>
          <p
            style={{
              margin: 0,
              fontSize: '22px',
              fontWeight: 700,
              color: '#B8860B',
              lineHeight: 1.45,
              fontFamily: hasArabicInTitle ? EXPORT_SAFE_ARABIC_FONT : EXPORT_SAFE_SERIF_FONT,
              wordBreak: 'break-word',
            }}
          >
            {data.isSurahCertificate ? data.levelTitle : `${t('iqroLevel')} ${data.levelTitle}`}
          </p>
        </div>

        {/* Total Score & Sub-scores */}
        {data.score !== undefined && (
          <div style={{ margin: '8px 0' }}>
            <div style={{ display: 'inline-block', verticalAlign: 'middle' }}>
              {getBadgeIcon(data.badge || null)}
              <span
                style={{
                  display: 'inline-block',
                  verticalAlign: 'middle',
                  marginLeft: isRTL ? '0px' : '10px',
                  marginRight: isRTL ? '10px' : '0px',
                  fontSize: '22px',
                  fontWeight: 700,
                  color: '#036666',
                  lineHeight: 1.3,
                }}
              >
                {t('scoringTotalLabel' as any)}: {data.score}%
              </span>
            </div>
            {(typeof data.practiceAvg === 'number' || typeof data.examAvg === 'number') && (
              <p
                style={{
                  margin: '8px 0 0 0',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#334155',
                  lineHeight: 1.4,
                }}
              >
                {t('scoringPracticeCol' as any)}: {data.practiceAvg ?? 0}%
                {'   ·   '}
                {t('scoringExamCol' as any)}: {data.examAvg ?? 0}%
              </p>
            )}
          </div>
        )}

        {/* Footer Date & Signature */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingTop: '10px',
            gap: '24px',
          }}
        >
          <div style={{ textAlign: 'left', maxWidth: '48%' }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#334155', lineHeight: 1.35 }}>
              {t('certIssuedBy')}
            </p>
            <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#036666', lineHeight: 1.35 }}>
              {currentLocaleDate}
            </p>
          </div>
          <div style={{ textAlign: 'right', maxWidth: '48%' }}>
            <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#334155', lineHeight: 1.35 }}>
              {t('signatureLabel')}
            </p>
            <p style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#B8860B', lineHeight: 1.35 }}>
              {t('certSignatureTitle')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateGenerator;