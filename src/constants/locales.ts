export const LOCALES = {
    EN: { value: 'en', label: 'English', flag: '🇬🇧' },
    VI: { value: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' },
    ZH: { value: 'zh', label: '中文', flag: '🇨🇳' }
} as const;

export const LOCALE_OPTIONS = Object.values(LOCALES).map(item => item.value);