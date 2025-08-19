import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {AntdRegistry} from '@ant-design/nextjs-registry';
import Providers from '@/app/providers';
import '../globals.css';
import type {ReactNode} from 'react';
import {createTranslator} from 'next-intl';
import {TLocale} from "@/types";
import {LOCALE_OPTIONS} from "@/constants";

export const metadata: Metadata = { title: 'Life Bit' };

export default async function LocaleLayout({children,params: { locale }}: {
    children: ReactNode;
    params: { locale: TLocale };
}) {
    if (!LOCALE_OPTIONS.includes(locale as TLocale)) notFound();

    // const messages = await getMessages();
    const messages = (await import(`@/locales/${locale}.json`)).default;
    const t = createTranslator({locale, messages, namespace: 'app'});

    return (
        <html lang={locale} suppressHydrationWarning>
            <body>
                <AntdRegistry>
                    <Providers locale={locale} messages={messages}>
                        {children}
                    </Providers>
                </AntdRegistry>
            </body>
        </html>
    );
}
