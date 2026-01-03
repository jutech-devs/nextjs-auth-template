import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../src/contexts/AuthContext';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'NextAuth Pro - Enterprise Authentication Template',
  description: 'The most advanced Next.js authentication template with enterprise-grade security, beautiful UI components, and developer-friendly features.',
  keywords: ['nextjs', 'authentication', 'template', 'shadcn', 'typescript', 'oauth', '2fa'],
  authors: [{ name: 'NextAuth Pro Team' }],
  creator: 'NextAuth Pro',
  publisher: 'NextAuth Pro',
  openGraph: {
    title: 'NextAuth Pro - Enterprise Authentication Template',
    description: 'Get from zero to production in minutes with our advanced authentication system.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NextAuth Pro - Enterprise Authentication Template',
    description: 'The most advanced Next.js authentication template with enterprise-grade security.',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}