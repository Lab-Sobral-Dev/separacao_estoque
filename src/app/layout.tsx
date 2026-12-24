import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Separação de estoque',
  description: 'Relatório de separação — Laboratório Sobral',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-gray-100 text-ink print:bg-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
