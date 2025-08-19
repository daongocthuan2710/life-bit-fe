'use client';

import Link from 'next/link';
import {Avatar, Button, Dropdown, Layout, Space, Typography} from 'antd';
import {UserOutlined} from '@ant-design/icons';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import {useLocale} from 'next-intl';
import {ThemeToggle} from "./ThemeToggle";

type User = {name: string; avatarUrl?: string} | null;

export default function Header({user}: {user: User}) {
    const locale = useLocale();

    return (
        <Layout.Header
            style={{
                position: 'sticky',
                top: 0,
                zIndex: 50,
                paddingInline: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: '#fff',
            }}
        >
            <Link href={`/${locale}`} style={{display: 'flex', alignItems: 'center', gap: 8, color: 'inherit'}}>
                <div style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    background: 'var(--ant-color-primary)',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#fff',
                    fontWeight: 700
                }}>
                </div>
                <Typography.Text strong>Life&nbsp;Bit</Typography.Text>
            </Link>

            <div style={{flex: 1}} />
            <Space size={12} align="center">
                <ThemeToggle />
                <LanguageSwitcher />

                {user ? (
                    <Dropdown
                        menu={{
                            items: [
                                {key: 'profile', label: <Link href={`/${locale}/profile`}>Profile</Link>},
                                {type: 'divider'},
                                {key: 'logout', label: <button onClick={() => {/* TODO: sign out */}}>Sign out</button>}
                            ]
                        }}
                        trigger={['click']}
                    >
                        <Avatar
                            src={user.avatarUrl}
                            icon={<UserOutlined />}
                            style={{cursor: 'pointer'}}
                        />
                    </Dropdown>
                ) : (
                    <>
                        <Link href={`/${locale}/login`}><Button type="default">Log in</Button></Link>
                        <Link href={`/${locale}/register`}><Button type="primary">Register</Button></Link>
                    </>
                )}
            </Space>
        </Layout.Header>
    );
}
