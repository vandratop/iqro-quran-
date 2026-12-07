
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation, TranslationKeys } from '../contexts/LanguageContext';
import { ArrowLeft, FileText } from 'lucide-react';
import { TermsOfServiceContent } from '../components/LegalPages';

const TermsOfService: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <div className="max-w-4xl mx-auto p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
            <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-emerald-600 font-bold min-h-[44px] min-w-[44px] px-2 py-1" aria-label={t('cancel' as TranslationKeys)}><ArrowLeft size={20}/> {t('cancel' as TranslationKeys)}</button>
            <h1 className="text-3xl font-black mb-8 flex items-center gap-3"><FileText className="text-yellow-500" /> {t('termsTitle' as TranslationKeys)}</h1>
            <TermsOfServiceContent />
        </div>
    );
};

export default TermsOfService;
    