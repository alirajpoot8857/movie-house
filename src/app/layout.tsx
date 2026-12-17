import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'MIDNIGHT REEL — Movie Discovery & Free Legal Streaming',
    template: '%s | MIDNIGHT REEL',
  },
  description:
    'Discover Trending, Bollywood, Hollywood, South Indian, Pakistani, Animation, and Horror movies via TMDB, find legal streaming providers via JustWatch, and watch verified Public Domain & Creative Commons full movies free.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#09090D] font-sans text-[#F4F4F6] antialiased">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
