

import React from 'react';
import { CertificateData } from '../../types';
import { useTranslation, TranslationKeys } from '../../contexts/LanguageContext'; // NEW: Import TranslationKeys
import { Award } from 'lucide-react';

interface CertificateGeneratorProps {
  data: CertificateData;
  // This ref is typically passed from the parent component that will use html2canvas
  // to capture the content of this component.
  certificateRef: React.RefObject<HTMLDivElement>;
  userNameInput: string; // User input for name
}

const getBadgeIcon = (badge: 'gold' | 'silver' | 'bronze' | null) => {
    switch (badge) {
        case 'gold': return <Award size={64} fill="#FFD700" className="text-gold-light" />;
        case 'silver': return <Award size={64} fill="#C0C0C0" className="text-slate-400" />;
        case 'bronze': return <Award size={64} fill="#CD7F32" className="text-amber-700" />;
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
        className="certificate-template p-8 bg-gradient-to-br from-blue-50 via-white to-gold-50 text-slate-900 text-center relative overflow-hidden font-serif" 
        style={{ width: '800px', height: '600px', backgroundImage: 'url(https://raw.githubusercontent.com/klik2x/iqro-quran/main/assets/certificate_bg.png)', backgroundSize: 'cover', backgroundPosition: 'center', boxSizing: 'border-box' }}
    >
        <div className="border-4 border-gold-dark p-8 h-full flex flex-col justify-between" style={{ borderColor: '#D4AF37' }}>
            <p className="text-xl text-emerald-dark" style={{ color: '#036666' }}>{t('certPraiseAllah')}</p>
            <h1 className="text-5xl font-bold text-gold-dark mt-4 mb-4" style={{ color: '#D4AF37' }}>{t('sertifikatKelulusanIqro')}</h1>
            <p className="text-xl text-slate-700">{t('certAwardedTo')}</p>
            <p className="text-4xl font-bold mt-2 mb-4 text-emerald-dark" style={{ color: '#036666' }}>{userNameInput || t('defaultIqroUser')}</p>
            <p className="text-xl text-slate-700">{t('certForCompleting')}</p>
            <p className="text-3xl font-bold text-gold-dark mt-4 mb-4" style={{ color: '#D4AF37' }}>{t('iqroLevel')} {data.levelTitle}</p>
            
            {data.score !== undefined && (
                 <div className="flex items-center justify-center gap-4 mt-2">
                     {getBadgeIcon(data.badge || null)}
                     <p className="text-4xl font-bold text-emerald-dark" style={{ color: '#036666' }}>{t('certWithScore')} {data.score}%</p>
                 </div>
            )}
           
            <div className="mt-8 flex justify-between items-end">
                <div className="text-left space-y-2">
                    <p className="text-lg text-slate-700">{t('certIssuedBy')}</p>
                    <p className="text-lg font-bold text-emerald-dark" style={{ color: '#036666' }}>{currentLocaleDate}</p>
                </div>
                <div className="text-right space-y-2">
                    <p className="text-lg text-slate-700">{t('signatureLabel')}</p>
                    <p className="text-2xl font-bold text-gold-dark" style={{ color: '#D4AF37' }}>{t('certSignatureTitle')}</p>
                </div>
            </div>
        </div>
    </div>
  );
};

export default CertificateGenerator;