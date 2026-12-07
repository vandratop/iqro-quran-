

import React from 'react';
import { CertificateData } from '../../types';
import { useTranslation } from '../../contexts/LanguageContext';
import { Award } from 'lucide-react';
import certificateBgUrl from '../../src/assets/images/certificate_bg_1796435686013.jpg';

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
        case 'gold': return <Award size={44} fill="#FFD700" className="text-gold-light" />;
        case 'silver': return <Award size={44} fill="#C0C0C0" className="text-slate-400" />;
        case 'bronze': return <Award size={44} fill="#CD7F32" className="text-amber-700" />;
        default: return null;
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

  return (
    <div 
        ref={certificateRef} 
        dir={isRTL ? 'rtl' : 'ltr'}
        className="certificate-template text-slate-900 text-center relative overflow-hidden font-serif" 
        style={{ width: '800px', height: '600px', backgroundColor: '#fdfbf7', padding: '92px 116px', boxSizing: 'border-box' }}
    >
        <img
            src={certificateBgUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />
        <div className="relative z-10 px-6 py-4 h-full flex flex-col justify-between">
            <div className="space-y-1">
                <p className="text-base font-medium" style={{ color: '#036666' }}>{t('certPraiseAllah')}</p>
                <h1 className="text-3xl font-bold leading-tight" style={{ color: '#B8860B' }}>{t('sertifikatKelulusanIqro')}</h1>
            </div>

            <div className="space-y-1.5">
                <p className="text-base text-slate-700">{t('certAwardedTo')}</p>
                <p className="text-3xl font-bold break-words" style={{ color: '#036666' }}>{userNameInput || t('defaultIqroUser')}</p>
                <p className="text-base text-slate-700">{t('certForCompleting')}</p>
                <p className="text-2xl font-bold" style={{ color: '#B8860B' }}>
                  {data.isSurahCertificate ? data.levelTitle : `${t('iqroLevel')} ${data.levelTitle}`}
                </p>
            </div>
            
            {data.score !== undefined && (
                 <div className="space-y-1">
                     <div className="flex items-center justify-center gap-3">
                         {getBadgeIcon(data.badge || null)}
                         <p className="text-2xl font-bold" style={{ color: '#036666' }}>
                             {t('scoringTotalLabel' as any)}: {data.score}%
                         </p>
                     </div>
                     {(typeof data.practiceAvg === 'number' || typeof data.examAvg === 'number') && (
                         <p className="text-xs font-semibold text-slate-700">
                             {t('scoringPracticeCol' as any)}: {data.practiceAvg ?? 0}% · {t('scoringExamCol' as any)}: {data.examAvg ?? 0}%
                         </p>
                     )}
                 </div>
            )}
           
            <div className="flex justify-between items-end pt-2">
                <div className="text-left space-y-1">
                    <p className="text-sm text-slate-700">{t('certIssuedBy')}</p>
                    <p className="text-sm font-bold" style={{ color: '#036666' }}>{currentLocaleDate}</p>
                </div>
                <div className="text-right space-y-1">
                    <p className="text-sm text-slate-700">{t('signatureLabel')}</p>
                    <p className="text-lg font-bold" style={{ color: '#B8860B' }}>{t('certSignatureTitle')}</p>
                </div>
            </div>
        </div>
    </div>
  );
};

export default CertificateGenerator;