'use client';

import React, {memo, useCallback, useEffect, useMemo, useRef, useState,} from 'react';
import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {
    Avatar,
    Badge,
    Button,
    Card,
    Empty,
    Flex,
    Input,
    Layout,
    List,
    message,
    Space,
    Tabs,
    Tag,
    theme,
    Tooltip,
    Typography,
} from 'antd';
import {
    CheckOutlined,
    ExclamationCircleOutlined,
    MessageOutlined,
    SendOutlined,
    UserOutlined,
} from '@ant-design/icons';

const { Sider, Content } = Layout;

type Id = string;
type Role = 'agent' | 'user';

type QueueItem = {
    id: Id;
    userName: string;
    preview: string;
    time: string; // e.g. '10:45 AM'
};

type ChatMessage = {
    id: Id;
    sender: Role;
    text: string;
    at: string; // ISO or display string
};

type Conversation = {
    id: Id;
    userName: string;
    lastActivity: string; // relative time label
    messages: ChatMessage[];
    unread?: number;
    claimedByMe?: boolean;
};

//
// ---- Mock data (replace with API calls) ----
const MOCK_QUEUE: QueueItem[] = [
    { id: 'q1', userName: 'John Doe', preview: 'Hello, I need assistance with my account', time: '10:45 AM' },
    { id: 'q2', userName: 'Alice Smith', preview: 'Can you help me with a billing issue?', time: '10:30 AM' },
    { id: 'q3', userName: 'Michael Brown', preview: 'I have a question about your product', time: '10:15 AM' },
    { id: 'q4', userName: 'Emily Johnson', preview: 'I’m experiencing a technical problem...', time: '9:50 AM' },
];

const MOCK_CHATS: Conversation[] = [
    {
        id: 'c1',
        userName: 'Darlene Robertson',
        lastActivity: '2h',
        unread: 1,
        claimedByMe: true,
        messages: [
            { id: 'm1', sender: 'user', text: 'I received the wrong item.', at: '10:45 AM' },
            { id: 'm2', sender: 'agent', text: "I'm sorry to hear that. I'll arrange for a replacement.", at: '10:46 AM' },
            { id: 'm3', sender: 'user', text: 'Thank you!', at: '10:47 AM' },
        ],
    },
    {
        id: 'c2',
        userName: 'Cameron Williamson',
        lastActivity: '15m',
        messages: [
            { id: 'm1', sender: 'user', text: 'Sure, what seems to be the problem?', at: '9:25 AM' },
        ],
    },
    {
        id: 'c3',
        userName: 'Kathryn Murphy',
        lastActivity: '1h',
        messages: [
            { id: 'm1', sender: 'user', text: 'I received the wrong order number...', at: '9:46 AM' },
        ],
    },
    { id: 'c4', userName: 'Wade Warren', lastActivity: '5m', messages: [{ id: 'm1', sender: 'user', text: 'Thank you!', at: '10:47 AM' }] },
];

//
// ---- Small helpers ----
const byId = <T extends { id: Id }>(arr: T[], id: Id) => arr.find((x) => x.id === id);
const nowLabel = () => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date());

//
// ---- Queue Item Card ----
const QueueCard = memo(function QueueCard({
                                              item,
                                              onClaim,
                                              t,
                                          }: {
    item: QueueItem;
    onClaim: (id: Id) => void;
    t: (k: string) => string;
}) {
    return (
        <Card
            hoverable
            size="small"
            style={{ borderRadius: 12 }}
        >
            <Flex gap={12} align="start" justify="space-between">
                <Flex gap={12} align="start">
                    <Avatar icon={<UserOutlined />} />
                    <div>
                        <Flex justify="space-between" align="center" style={{ gap: 12 }}>
                            <Typography.Text strong>{item.userName}</Typography.Text>
                            <Typography.Text type="secondary" style={{ whiteSpace: 'nowrap' }}>
                                {item.time}
                            </Typography.Text>
                        </Flex>
                        <Typography.Text type="secondary">{item.preview}</Typography.Text>
                    </div>
                </Flex>
                <Button size="small" onClick={() => onClaim(item.id)} icon={<CheckOutlined />}>
                    {t('claim')}
                </Button>
            </Flex>
        </Card>
    );
});

//
// ---- Conversation List Item ----
const ConversationRow = memo(function ConversationRow({
                                                          conv,
                                                          active,
                                                          onOpen,
                                                      }: {
    conv: Conversation;
    active: boolean;
    onOpen: (id: Id) => void;
}) {
    return (
        <div
            onClick={() => onOpen(conv.id)}
            role="button"
            className={`conv-row ${active ? 'active' : ''}`}
            aria-label={`Open conversation with ${conv.userName}`}
        >
            <Flex align="center" gap={10}>
                <Avatar icon={<UserOutlined />} />
                <div style={{ overflow: 'hidden' }}>
                    <Flex justify="space-between" align="center" style={{ gap: 8 }}>
                        <Typography.Text strong ellipsis style={{ maxWidth: 160 }}>
                            {conv.userName}
                        </Typography.Text>
                        <Typography.Text type="secondary" style={{ whiteSpace: 'nowrap' }}>
                            {conv.lastActivity}
                        </Typography.Text>
                    </Flex>
                    <Space size={6} style={{ marginTop: 4 }}>
                        {conv.claimedByMe && <Tag color="blue">Me</Tag>}
                        {!!conv.unread && <Badge count={conv.unread} />}
                    </Space>
                </div>
            </Flex>

            <style jsx>{`
                .conv-row {
                    padding: 10px 12px;
                    border-radius: 10px;
                    cursor: pointer;
                    transition: background 0.16s ease;
                }
                .conv-row:hover {
                    background: rgba(0, 0, 0, 0.05);
                }
                :global(html.dark) .conv-row:hover {
                    background: rgba(255, 255, 255, 0.06);
                }
                .conv-row.active {
                    background: rgba(0, 0, 0, 0.07);
                }
                :global(html.dark) .conv-row.active {
                    background: rgba(255, 255, 255, 0.08);
                }
            `}</style>
        </div>
    );
});

//
// ---- Message Bubble ----
const Bubble = memo(function Bubble({
                                        msg,
                                    }: {
    msg: ChatMessage;
}) {
    const mine = msg.sender === 'agent';
    return (
        <Flex justify={mine ? 'flex-end' : 'flex-start'} style={{ width: '100%' }}>
            <div className={`bubble ${mine ? 'mine' : ''}`}>
                <div className="text">{msg.text}</div>
                <div className="time">{msg.at}</div>
            </div>

            <style jsx>{`
                .bubble {
                    max-width: min(78%, 640px);
                    border-radius: 16px;
                    padding: 8px 12px;
                    margin: 4px 0;
                    background: rgba(0, 0, 0, 0.06);
                    color: inherit;
                }
                .bubble.mine {
                    background: #1677ff;
                    color: #fff;
                }
                .text {
                    white-space: pre-wrap;
                    word-break: break-word;
                }
                .time {
                    opacity: 0.7;
                    font-size: 12px;
                    margin-top: 2px;
                    text-align: right;
                }
                :global(html.dark) .bubble {
                    background: rgba(255, 255, 255, 0.08);
                }
            `}</style>
        </Flex>
    );
});

//
// ---- Composer (input + send) ----
const Composer = memo(function Composer({
                                            value,
                                            onChange,
                                            onSend,
                                            placeholder,
                                            sending,
                                        }: {
    value: string;
    onChange: (v: string) => void;
    onSend: () => void;
    placeholder: string;
    sending?: boolean;
}) {
    const onPressEnter = (e: any) => {
        if (!e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    };

    return (
        <Flex gap={8} align="center" style={{ padding: 12 }}>
            <Input.TextArea
                autoSize={{ minRows: 1, maxRows: 4 }}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onPressEnter={onPressEnter}
            />
            <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={onSend}
                disabled={!value.trim()}
                loading={sending}
            />
        </Flex>
    );
});

//
// ---- Main Page ----
export default function SupportPage() {
    const t = useTranslations('app.support');
    const { token } = theme.useToken();
    const [api, contextHolder] = message.useMessage();

    // local state – replace with SWR/React Query + API
    const [queue, setQueue] = useState<QueueItem[]>(MOCK_QUEUE);
    const [chats, setChats] = useState<Conversation[]>(MOCK_CHATS);
    const [activeId, setActiveId] = useState<Id | null>(MOCK_CHATS[0]?.id ?? null);
    const [draft, setDraft] = useState('');

    const activeConv = useMemo(
        () => (activeId ? byId(chats, activeId) ?? null : null),
        [chats, activeId]
    );

    const handleClaim = useCallback(
        (qid: Id) => {
            const q = byId(queue, qid);
            if (!q) return;
            // Create a new conversation from queue item
            const newConv: Conversation = {
                id: `c_${qid}`,
                userName: q.userName,
                lastActivity: 'now',
                messages: [{ id: `m_${Date.now()}`, sender: 'user', text: q.preview, at: q.time }],
                unread: 1,
                claimedByMe: true,
            };
            setQueue((prev) => prev.filter((x) => x.id !== qid));
            setChats((prev) => [newConv, ...prev]);
            setActiveId(newConv.id);
            api.success(t('claimedToast', { name: q.userName }));
        },
        [queue, t, api]
    );

    const openConv = useCallback((id: Id) => {
        setActiveId(id);
        setChats((prev) =>
            prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c))
        );
    }, []);

    const sendMessage = useCallback(() => {
        if (!activeConv || !draft.trim()) return;
        const newMsg: ChatMessage = {
            id: `m_${Date.now()}`,
            sender: 'agent',
            text: draft.trim(),
            at: nowLabel(),
        };
        setChats((prev) =>
            prev.map((c) =>
                c.id === activeConv.id
                    ? {
                        ...c,
                        messages: [...c.messages, newMsg],
                        lastActivity: 'now',
                    }
                    : c
            )
        );
        setDraft('');
    }, [draft, activeConv]);

    // scroll to bottom when messages change
    const bottomRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeConv?.messages.length]);

    return (
        <main style={{ padding: 16 }}>
            {contextHolder}

            <Tabs
                defaultActiveKey="queue"
                items={[
                    { key: 'queue', label: t('tabs.queue') },
                    { key: 'chats', label: t('tabs.myChats') },
                ]}
            />

            <Layout
                style={{
                    border: `1px solid ${token.colorBorderSecondary}`,
                    borderRadius: 12,
                    overflow: 'hidden',
                }}
            >
                {/* Left pane */}
                <Sider
                    width={340}
                    style={{
                        background: token.colorBgContainer,
                        borderRight: `1px solid ${token.colorBorderSecondary}`,
                    }}
                    breakpoint="lg"
                    collapsedWidth={0}
                >
                    <div style={{ padding: 12 }}>
                        <Typography.Text strong>{t('sections.unassigned')}</Typography.Text>
                        <Space direction="vertical" size={12} style={{ width: '100%', marginTop: 8 }}>
                            {queue.length ? (
                                queue.map((q) => (
                                    <QueueCard key={q.id} item={q} onClaim={handleClaim} t={t} />
                                ))
                            ) : (
                                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('empty.queue')} />
                            )}
                        </Space>

                        <Flex align="center" justify="space-between" style={{ marginTop: 16 }}>
                            <Typography.Text strong>{t('sections.conversations')}</Typography.Text>
                            <Tooltip title={t('actions.openInNew')}>
                                <Link href="/support/inbox">
                                    <Button size="small" type="text" icon={<MessageOutlined />} />
                                </Link>
                            </Tooltip>
                        </Flex>

                        <div style={{ marginTop: 8 }}>
                            <List
                                dataSource={chats}
                                split={false}
                                renderItem={(c) => (
                                    <List.Item style={{ padding: 6 }}>
                                        <ConversationRow
                                            conv={c}
                                            active={c.id === activeId}
                                            onOpen={openConv}
                                        />
                                    </List.Item>
                                )}
                            />
                        </div>
                    </div>
                </Sider>

                {/* Right pane */}
                <Content style={{ background: token.colorBgContainer }}>
                    {activeConv ? (
                        <div style={{ height: 'calc(100dvh - 220px)', display: 'flex', flexDirection: 'column' }}>
                            {/* Header */}
                            <div
                                style={{
                                    padding: 12,
                                    borderBottom: `1px solid ${token.colorBorderSecondary}`,
                                }}
                            >
                                <Flex align="center" justify="space-between">
                                    <Flex align="center" gap={10}>
                                        <Avatar icon={<UserOutlined />} />
                                        <div>
                                            <Typography.Text strong>{activeConv.userName}</Typography.Text>
                                            <div>
                                                <Typography.Text type="secondary">
                                                    {t('about.lastActive', { when: activeConv.lastActivity })}
                                                </Typography.Text>
                                                {activeConv.claimedByMe ? (
                                                    <Tag color="blue" style={{ marginLeft: 8 }}>{t('labels.claimedByYou')}</Tag>
                                                ) : null}
                                            </div>
                                        </div>
                                    </Flex>
                                    <Tooltip title={t('tips.secure')}>
                                        <Tag icon={<ExclamationCircleOutlined />} color="default">
                                            {t('labels.secure')}
                                        </Tag>
                                    </Tooltip>
                                </Flex>
                            </div>

                            {/* Messages */}
                            <div style={{ flex: 1, padding: 12, overflow: 'auto' }}>
                                {activeConv.messages.map((m) => (
                                    <Bubble key={m.id} msg={m} />
                                ))}
                                <div ref={bottomRef} />
                            </div>

                            {/* Composer */}
                            <div style={{ borderTop: `1px solid ${token.colorBorderSecondary}` }}>
                                <Composer
                                    value={draft}
                                    onChange={setDraft}
                                    onSend={sendMessage}
                                    placeholder={t('placeholders.type')}
                                />
                            </div>
                        </div>
                    ) : (
                        <Flex align="center" justify="center" style={{ height: 420 }}>
                            <Empty description={t('empty.noConversation')} />
                        </Flex>
                    )}
                </Content>
            </Layout>
        </main>
    );
}
