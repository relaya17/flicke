import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Flicke - פלטפורמת וידאו בטוחה',
  description: 'פלטפורמת וידאו קצר חברתית, בטוחה ומוסרית',
  keywords: ['flicke', 'video', 'social', 'safe', 'community'],
  authors: [{ name: 'Flicke Team' }],
  openGraph: {
    title: 'Flicke',
    description: 'פלטפורמת וידאו קצר חברתית, בטוחה ומוסרית',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html lang="he" dir="rtl">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
