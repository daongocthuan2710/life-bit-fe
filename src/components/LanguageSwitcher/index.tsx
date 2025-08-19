'use client';

import {useCallback, useMemo} from 'react';
import {Button, Dropdown, type MenuProps, Space} from 'antd';
import {useLocale} from 'next-intl';
import {usePathname, useRouter, useSearchParams} from 'next/navigation';
import {LOCALE_OPTIONS, LOCALES} from '@/constants';
import type {TLocale} from '@/types';
import {IconWorld} from '@tabler/icons-react';

export default function LanguageSwitcher() {
    const currentLocale = useLocale();
    const pathname = usePathname() || '/';
    const router = useRouter();
    const searchParams = useSearchParams();

    const allLocales = Object.values(LOCALES);
    const localeItem =
        allLocales.find((l) => l.value === currentLocale) ?? LOCALES.EN;

    const buildNextPath = useCallback(
        (nextLocale: TLocale) => {
            const segments = pathname.replace(/^\/+/, '').split('/').filter(Boolean);
            const hasLocale = LOCALE_OPTIONS.includes(segments[0] as TLocale);
            const rest = hasLocale ? segments.slice(1) : segments;
            return '/' + [nextLocale, ...rest].join('/');
        },
        [pathname]
    );

    type MenuClick = NonNullable<MenuProps['onClick']>;
    const onSelect = useCallback<MenuClick>(
        (info) => {
            const nextLocale = String(info.key) as TLocale;
            if (nextLocale === localeItem.value) return;

            const nextPath = buildNextPath(nextLocale);
            const qs = searchParams?.toString();
            const hash = typeof window !== 'undefined' ? window.location.hash : '';
            const href = qs ? `${nextPath}?${qs}${hash}` : `${nextPath}${hash}`;

            router.replace(href);
        },
        [localeItem.value, buildNextPath, router, searchParams]
    );

    const items: MenuProps['items'] = useMemo(
        () =>
            allLocales.map((l) => ({
                key: l.value,
                label: (
                    <Space>
                        <span style={{ fontSize: 16, lineHeight: 1 }}>{l.flag}</span>
                        <span>{l.label}</span>
                    </Space>
                ),
            })),
        [allLocales]
    );

    const menuProps: MenuProps = useMemo(
        () => ({
            items,
            onClick: onSelect,
            selectedKeys: [localeItem.value],
        }),
        [items, onSelect, localeItem.value]
    );

    return (
        <Dropdown trigger={['click']} menu={menuProps} placement="bottomRight">
            <Button
                size="small"
                shape="round"
                type="default"
                aria-label="Language switcher"
                style={{
                    paddingInline: 12,
                    height: 28,
                    borderRadius: 999,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                }}
            >
                <IconWorld size={16} />
                <span style={{ fontWeight: 600 }}>
          {localeItem.flag}
        </span>
            </Button>
        </Dropdown>
    );
}
