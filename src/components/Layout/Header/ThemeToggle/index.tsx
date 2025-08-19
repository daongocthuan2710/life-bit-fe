import {createContext, useContext} from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
type ThemeCtx = {mode: ThemeMode; setMode: (m: ThemeMode) => void};
const ThemeContext = createContext<ThemeCtx | null>(null);

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used inside Providers');
    return ctx;
}