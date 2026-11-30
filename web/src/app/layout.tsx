import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../index.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'HMS 360 · Admin Dashboard',
  description: 'Multi-tenant Hospital Management System Dashboard',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
