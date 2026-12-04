
import i18next from 'i18next';

import en from './locales/en.json';
import pl from './locales/pl.json';
import ru from './locales/ru.json';

export const supportedLanguages = ['en', 'pl', 'ru'];

const languageKey = 'meter-readings-language';

function getInitialLanguage() {
    const savedLanguage = localStorage.getItem(languageKey);

    if (supportedLanguages.includes(savedLanguage)) {
        return savedLanguage;
    }

    const browserLanguage = navigator.language
        .split('-')[0]
        .toLowerCase();

    return supportedLanguages.includes(browserLanguage)
        ? browserLanguage
        : 'en';
}

await i18next.init({
    lng: getInitialLanguage(),

    fallbackLng: 'en',

    supportedLngs: supportedLanguages,

    resources: {
        en: { translation: en },
        pl: { translation: pl },
        ru: { translation: ru }
    },

    interpolation: {
        escapeValue: false
    }
});

export function t(key, options) {
    return i18next.t(key, options);
}

export async function changeLanguage(language) {
    if (!supportedLanguages.includes(language)) {
        return;
    }

    await i18next.changeLanguage(language);

    localStorage.setItem(languageKey, language);
}
