'use client';

import React, {useMemo} from 'react';
import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {Button, Card, Col, message, Row, Space, Tooltip, Typography} from 'antd';
import Header from '@/components/Layout/Header';
import {
    IconCalendar,
    IconCheck,
    IconCurrencyDollar,
    IconHeadset,
    IconMessageCircle,
    IconNotes,
} from '@tabler/icons-react';

type ModuleItem = {
    key: string;
    href: string;
    color: string;
    icon: React.ReactNode;
    title: string;
    description: string;
    extra?: React.ReactNode;
    disabled?: boolean;
    disabledReason?: string;
};

function CircleIcon({ color, children }: { color: string; children: React.ReactNode }) {
    return (
        <span className="circle" style={{ background: color }} aria-hidden>
          {children}
            <style jsx>{`
                .circle {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 40px;
                    height: 40px;
                    border-radius: 999px;
                    color: #fff;
                    transition: transform 180ms ease;
                }
                :global(.ant-card:hover) .circle {
                    transform: scale(1.04);
                }
            `}</style>
        </span>
    );
}

export default function Home() {
    const t = useTranslations('app');
    const [msgApi, contextHolder] = message.useMessage();

    const modules = useMemo<ModuleItem[]>(
        () => [
            {
                key: 'tasks',
                href: '/tasks',
                color: '#3B82F6',
                icon: <IconCheck size={20} />,
                title: t('modules.tasks.title'),
                description: t('modules.tasks.desc'),
            },
            {
                key: 'notes',
                href: '/notes',
                color: '#F59E0B',
                icon: <IconNotes size={20} />,
                title: t('modules.notes.title'),
                description: t('modules.notes.desc'),
            },
            {
                key: 'calendar',
                href: '/calendar',
                color: '#8B5CF6',
                icon: <IconCalendar size={20} />,
                title: t('modules.calendar.title'),
                description: t('modules.calendar.desc'),
                disabled: true,
                disabledReason: t('warnings.adminOnly'),
            },
            {
                key: 'support',
                href: '/support',
                color: '#22C55E',
                icon: <IconHeadset size={20} />,
                title: t('modules.support.title'),
                description: t('modules.support.desc'),
                extra: (
                    <Space>
                        <Link href="/support/new">
                            <Button type="primary" size="small">{t('actions.send')}</Button>
                        </Link>
                        <Link href="/support/queue">
                            <Button size="small">{t('actions.queue')}</Button>
                        </Link>
                    </Space>
                ),
            },
            {
                key: 'budget',
                href: '/budget',
                color: '#10B981',
                icon: <IconCurrencyDollar size={20} />,
                title: t('modules.budget.title'),
                description: t('modules.budget.desc'),
                disabled: true,
                disabledReason: t('warnings.unsupported'),
            },
            {
                key: 'dm',
                href: '/dm',
                color: '#60A5FA',
                icon: <IconMessageCircle size={20} />,
                title: t('modules.dm.title'),
                description: t('modules.dm.desc'),
            },
        ],
        [t]
    );

    const CardInner = (m: ModuleItem) => (
        <Card
            hoverable={!m.disabled}
            className={`module-card ${m.disabled ? 'is-disabled' : ''}`}
            styles={{ body: { padding: 16 } }}
            aria-disabled={m.disabled}
        >
            <Space align="start" size={14}>
                <CircleIcon color={m.color}>{m.icon}</CircleIcon>
                <div className="card-content">
                    <Typography.Title level={4} style={{ margin: 0 }}>
                        {m.title}
                    </Typography.Title>
                    <Typography.Text type="secondary">{m.description}</Typography.Text>
                    {!m.disabled && m.extra && <div className="card-extra">{m.extra}</div>}
                </div>
            </Space>
        </Card>
    );

    return (
        <main className="container max-w-full">
            {contextHolder}
            <Header user={{ name: 'User Test' }} />

            <div className="page-head">
                <Typography.Title level={3} style={{ margin: 0 }}>
                    {t('title')}
                </Typography.Title>
            </div>

            <Row gutter={[16, 16]}>
                {modules.map((m) => (
                    <Col key={m.key} xs={24} md={12}>
                        {m.disabled ? (
                            <Tooltip title={m.disabledReason}>
                                <div
                                    role="button"
                                    tabIndex={0}
                                    className="card-link"
                                    onClick={() => msgApi.warning(m.disabledReason || '')}
                                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && msgApi.warning(m.disabledReason || '')}
                                    aria-label={`${m.title} - ${m.disabledReason}`}
                                >
                                    {CardInner(m)}
                                </div>
                            </Tooltip>
                        ) : (
                            <Link href={m.href} className="card-link" aria-label={m.title}>
                                {CardInner(m)}
                            </Link>
                        )}
                    </Col>
                ))}
            </Row>

            <style jsx>{`
                .container { padding: 16px; }
                .page-head {
                    margin: 16px 0;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .card-link { display: block; }
                .module-card { border-radius: 12px; transition: transform 160ms ease, box-shadow 160ms ease, opacity 160ms ease; }
                .module-card.is-disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    box-shadow: none;
                }
                .card-content { display: grid; gap: 4px; }
                .card-extra { margin-top: 10px; }
                @media (min-width: 1024px) { .container { padding: 24px; } }
            `}</style>
        </main>
    );
}
