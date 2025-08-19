'use client';

import {FC, useCallback, useMemo} from 'react';
import {Button, Tooltip} from 'antd';
import {DesktopOutlined, MoonOutlined, SunOutlined} from '@ant-design/icons';
import {useTheme} from '@/app/providers';
import type {TThemeMode} from '@/types';
import {THEME_MODE} from '@/constants';

const ORDER: TThemeMode[] = [
    THEME_MODE.LIGHT,
    THEME_MODE.DARK,
    THEME_MODE.SYSTEM,
];

const nextMode = (m: TThemeMode): TThemeMode =>
    ORDER[(ORDER.indexOf(m) + 1) % ORDER.length];

export const ThemeToggle: FC = () => {
    const {mode, setMode} = useTheme();

    const meta = useMemo(() => {
        switch (mode) {
            case THEME_MODE.DARK:
                return { label: 'Dark', icon: <MoonOutlined className="theme-icon" /> };
            case THEME_MODE.SYSTEM:
                return { label: 'System', icon: <DesktopOutlined className="theme-icon" /> };
            default:
                return { label: 'Light', icon: <SunOutlined className="theme-icon" /> };
        }
    }, [mode]);

    const handleClick = useCallback(() => {
        setMode(nextMode(mode));
    }, [mode, setMode]);

    return (
        <>
            <Tooltip title={`Theme: ${meta.label}`}>
                <Button
                    size="small"
                    shape="round"
                    type="default"
                    onClick={handleClick}
                    aria-label={`Toggle theme, current ${meta.label}`}
                    style={{
                        height: 28,
                        width: 36,
                        padding: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 999,
                    }}
                    icon={<span key={mode} className="icon-wrap">{meta.icon}</span>}
                />
            </Tooltip>

            <style jsx>{`
        .icon-wrap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 16px;
          height: 16px;
          animation: pop 220ms ease-out;
        }
        .theme-icon {
          font-size: 20px;
        }
        @keyframes pop {
          from { transform: scale(0.6) rotate(-20deg); opacity: 0; }
          to { transform: scale(1) rotate(0); opacity: 1; }
        }
      `}</style>
        </>
    );
};
