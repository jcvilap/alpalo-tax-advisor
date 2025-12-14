import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tax Optimizer | Plan Your Tax Strategy',
  description:
    'A comprehensive tax planning tool to help optimize your tax strategy. Compare scenarios, model S-Corp vs Sole Prop, and find the most tax-efficient approach for your business income.',
  keywords: [
    'tax planning',
    'tax optimization',
    'S-Corp',
    'self-employment tax',
    'solo 401k',
    'SEP IRA',
    'capital gains',
    'tax calculator',
  ],
  authors: [{ name: 'Tax Optimizer' }],
  openGraph: {
    title: 'Tax Optimizer | Plan Your Tax Strategy',
    description:
      'Compare tax scenarios and find the most efficient strategy for your business income.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
