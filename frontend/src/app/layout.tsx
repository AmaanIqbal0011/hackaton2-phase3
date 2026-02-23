import type { Metadata } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';
import ChatWidget from './components/ChatWidget';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'TaskFlow — AI-Powered Task Management',
  description: 'Organize smarter and achieve faster with the AI-powered task management platform built for creators, students, and teams.',
  keywords: ['todo', 'task management', 'productivity', 'AI', 'project management'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}>
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
