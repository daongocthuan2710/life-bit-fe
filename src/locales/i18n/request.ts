import {getRequestConfig} from 'next-intl/server';
import type {AbstractIntlMessages} from 'next-intl';

const LOCALES = ['en', 'vi', 'zh'] as const;
type Locale = typeof LOCALES[number];

export default getRequestConfig(async ({locale}) => {
    const l: Locale = (LOCALES as readonly string[]).includes(locale as string)
        ? (locale as Locale)
        : 'en';
    const messages = (await import(`@/locales/${locale}.json`)).default as AbstractIntlMessages;

    return { locale: l, messages };
});
