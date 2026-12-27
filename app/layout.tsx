import type { Metadata } from 'next';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Checkrite — Real Value Everyday',
  description:
    'Browse weekly Checkrite store leaflets, festive specials, promotions, competitions, shopping lists, and store locations across South Africa.',
  openGraph: {
    title: 'Checkrite — Real Value Everyday',
    description:
      'Browse weekly Checkrite store leaflets, festive specials, promotions, competitions, shopping lists, and store locations across South Africa.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Checkrite — Real Value Everyday',
    description:
      'Browse weekly Checkrite store leaflets, festive specials, promotions, competitions, shopping lists, and store locations across South Africa.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className="font-sans bg-[#072B66] text-slate-900 antialiased selection:bg-[#8CC63F]/30 selection:text-[#072654]"
        suppressHydrationWarning
      >
        <ErrorBoundary>
          <FirebaseProvider>{children}</FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
