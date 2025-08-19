import {getRequestConfig} from 'next-intl/server';
import {LOCALE_OPTIONS, LOCALES} from "@/constants";
import {TLocale} from "@/types";

export default getRequestConfig(async ({locale}) => {
    const l: TLocale = (LOCALE_OPTIONS as readonly string[]).includes(locale as string)
        ? (locale as TLocale)
        : LOCALES.EN.value;
    const messages = (await import(`@/locales/${locale}.json`)).default;

    return { locale: l, messages };
});