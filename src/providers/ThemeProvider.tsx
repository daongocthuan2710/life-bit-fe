import {createContext, PropsWithChildren, useContext, useEffect, useMemo, useState} from "react";
import {TThemeMode} from "@/types/theme";
import {THEME_MODE} from "@/constants";

type ThemeCtx = {mode: TThemeMode; setMode: (m: TThemeMode) => void};
const ThemeContext = createContext<ThemeCtx | null>(null);

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used inside Providers');
    return ctx;
}

export const ThemeProvider: React.FC<PropsWithChildren> = ({children}) => {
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
        if (mode !== THEME_MODE.SYSTEM) return;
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
        const dark = mode === THEME_MODE.DARK || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
        document.documentElement.dataset.theme = dark ? THEME_MODE.DARK : THEME_MODE.LIGHT;
    }, [mode]);

    const dark =
        mode === THEME_MODE.DARK || (mode === THEME_MODE.SYSTEM && typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

    return (
        <ThemeContext.Provider value={{mode, setMode}}>
            {children}
        </ThemeContext.Provider>
    );
};