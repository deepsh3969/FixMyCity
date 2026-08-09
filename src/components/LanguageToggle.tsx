import React from 'react';
import { useLanguage } from './LanguageContext';
import { Languages } from 'lucide-react';

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <button
      onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
      className="flex items-center gap-2 p-2 hover:bg-slate-800 dark:hover:bg-slate-700 rounded-full sm:rounded-lg transition-colors text-slate-400 hover:text-white"
      title="Toggle Language (English / Marathi)"
    >
      <Languages className="w-5 h-5" />
      <span className="hidden sm:inline text-xs font-bold uppercase">{language === 'en' ? 'EN' : 'MR'}</span>
    </button>
  );
}
