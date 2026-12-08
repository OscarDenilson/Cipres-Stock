import React, { createContext, useState, useContext, useEffect } from 'react';
import { translations } from './services/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(() => {
        return localStorage.getItem('language') || 'en';
    });

    useEffect(() => {
        localStorage.setItem('language', lang);
    }, [lang]);

    const toggleLanguage = () => {
        setLang(prev => (prev === 'en' ? 'es' : 'en'));
    };

    // A utility function to retrieve a translated string dynamically
    const t = (key) => {
        return translations[lang][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
