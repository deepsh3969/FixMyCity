import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'mr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    'citizen.dashboard': 'Citizen Dashboard',
    'citizen.subtitle': 'Track your reported issues, monitor municipal progress, and help keep our city clean and safe.',
    'citizen.active': 'active issues',
    'citizen.report_new': 'Report New Issue',
    'citizen.activity_feed': 'Activity Feed',
    'citizen.community_map': 'Community Map',
    'citizen.switch_admin': 'Switch to Admin',
    'citizen.logout': 'Logout',
    // ... add more as needed
  },
  mr: {
    'citizen.dashboard': 'नागरिक डॅशबोर्ड',
    'citizen.subtitle': 'आपल्या नोंदवलेल्या समस्यांचा मागोवा घ्या, महापालिकेच्या प्रगतीवर लक्ष ठेवा आणि आपले शहर स्वच्छ आणि सुरक्षित ठेवण्यास मदत करा.',
    'citizen.active': 'सक्रिय समस्या',
    'citizen.report_new': 'नवीन समस्या नोंदवा',
    'citizen.activity_feed': 'अॅक्टिव्हिटी फीड',
    'citizen.community_map': 'समुदाय नकाशा',
    'citizen.switch_admin': 'अॅडमिनवर जा',
    'citizen.logout': 'बाहेर पडा',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('language') as Language;
    if (saved && (saved === 'en' || saved === 'mr')) {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string) => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
