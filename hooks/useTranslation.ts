import { useSettingsStore } from '../store/settingsStore';
import en from '../i18n/en.json';
import fr from '../i18n/fr.json';
import ar from '../i18n/ar.json';

const dictionaries = {
    en,
    fr,
    ar
};

type NestedKeyOf<ObjectType extends object> = 
    {[Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
        ? `${Key}` | `${Key}.${NestedKeyOf<ObjectType[Key]>}`
        : `${Key}`
    }[keyof ObjectType & (string | number)];

export type TranslationKey = NestedKeyOf<typeof en>;

export function useTranslation() {
    const { language } = useSettingsStore();

    const t = (key: TranslationKey, params?: Record<string, string | number>): string => {
        const dictionary = dictionaries[language] || dictionaries['fr'];
        
        // Split key for nested lookup
        const keys = (key as string).split('.');
        let value: any = dictionary;

        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                value = undefined;
                break;
            }
        }

        // Fallback to English if key involves a translation gap
        if (value === undefined && language !== 'en') {
            let fallbackValue: any = dictionaries['en'];
            for (const k of keys) {
                if (fallbackValue && typeof fallbackValue === 'object' && k in fallbackValue) {
                    fallbackValue = fallbackValue[k];
                } else {
                    fallbackValue = undefined;
                    break;
                }
            }
            value = fallbackValue;
        }

        let result = typeof value === 'string' ? value : key;

        // Simple interpolation for {param}
        if (params && typeof result === 'string') {
            Object.keys(params).forEach(paramKey => {
                const regex = new RegExp(`{${paramKey}}`, 'g');
                result = (result as string).replace(regex, String(params[paramKey]));
            });
        }

        return result as string;
    };

    return { t, language, isRTL: language === 'ar' };
}
