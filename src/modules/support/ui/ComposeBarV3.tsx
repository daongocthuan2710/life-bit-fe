'use client';

import React, {useState} from 'react';
import {Button, Input, Tooltip} from 'antd';
import {SmileOutlined} from '@ant-design/icons';
import {EmojiClickData, Theme} from 'emoji-picker-react';
import dynamic from 'next/dynamic';

const EmojiPicker = dynamic(() => import('emoji-picker-react'), { ssr: false });

export default function ComposeBarV3() {
    const [showEmoji, setShowEmoji] = useState(false);
    const [text, setText] = useState('');

    const onEmojiClick = (emojiData: EmojiClickData) => {
        setText((t) => t + emojiData.emoji);
    };

    return (
        <div style={{ display: 'grid', gap: 8 }}>
            <Input.TextArea
                value={text}
                onChange={(e) => setText(e.target.value)}
                autoSize={{ minRows: 1, maxRows: 4 }}
                placeholder="Type a message…"
                onPressEnter={(e) => {
                    if (!e.shiftKey) {
                        e.preventDefault();
                        // TODO: send text here
                        setText('');
                        setShowEmoji(false);
                    }
                }}
            />

            <Tooltip title="Emoji">
                <Button
                    icon={<SmileOutlined />}
                    onClick={() => setShowEmoji((s) => !s)}
                    aria-label="Toggle emoji picker"
                />
            </Tooltip>

            {showEmoji && (
                <div style={{ maxWidth: 360 }}>
                    <EmojiPicker
                        onEmojiClick={onEmojiClick}
                        lazyLoadEmojis
                        theme={Theme.AUTO}
                        searchDisabled={false}
                        skinTonesDisabled={false}
                        width="100%"
                    />
                </div>
            )}
        </div>
    );
}
