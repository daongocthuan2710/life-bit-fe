'use client';

import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {ConfigProvider, theme as antdTheme} from 'antd';
import {NextIntlClientProvider} from 'next-intl';
import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import 'dayjs/locale/zh-cn';
import '@ant-design/v5-patch-for-react-19';
import {TLocale} from "@/types";
import {TThemeMode} from "@/types/theme";
import {THEME_MODE} from "@/constants";

const antdLocales: Record<string, any> = { en: enUS, vi: viVN, zh: zhCN };

type ThemeCtx = {mode: TThemeMode; setMode: (m: TThemeMode) => void};
const ThemeContext = createContext<ThemeCtx | null>(null);

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used inside Providers');
    return ctx;
}

export default function Providers({children, locale, messages}: {
    children: React.ReactNode;
    locale: TLocale;
    messages: Record<string, any>;
}) {
    //Theme state
    const [mode, setMode] = useState<TThemeMode>(() => {
        if (typeof window === 'undefined') return THEME_MODE.SYSTEM;
        return (localStorage.getItem('theme') as TThemeMode) || THEME_MODE.SYSTEM;
    });

    // Track system preference when mode === 'system'
    const prefersDark = useMemo(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    }, []);

    useEffect(() => {
        if (mode !== 'system') return;
        const mm = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => {
            document.documentElement.dataset.theme = mm.matches ? THEME_MODE.DARK : THEME_MODE.LIGHT;
        };
        onChange();
        mm.addEventListener?.('change', onChange);
        return () => mm.removeEventListener?.('change', onChange);
    }, [mode]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        localStorage.setItem('theme', mode);
        const dark = mode === THEME_MODE.DARK || (mode === THEME_MODE.SYSTEM && window.matchMedia('(prefers-color-scheme: dark)').matches);
        document.documentElement.dataset.theme = dark ? THEME_MODE.DARK : THEME_MODE.LIGHT;
    }, [mode]);

    const dark =
        mode === THEME_MODE.DARK || (mode === THEME_MODE.SYSTEM && typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

    useEffect(() => {
        dayjs.locale(locale);
    }, [locale]);

    return (
    <ThemeContext.Provider value={{mode, setMode}}>
        <NextIntlClientProvider locale={locale} messages={messages}>
            <ConfigProvider
                locale={antdLocales[locale] ?? enUS}
                theme={{
                    algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
                    token: {borderRadius: 10}
                }}
            >
                {children}
            </ConfigProvider>
        </NextIntlClientProvider>
    </ThemeContext.Provider>
    );
}