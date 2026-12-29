import type { Metadata } from 'next';
import { Ubuntu } from 'next/font/google';
import './globals.css';

// Só define a variável: a fonte é aplicada pelo painel (font-painel), não no relatório.
const ubuntu = Ubuntu({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--fonte-ubuntu' });

export const metadata: Metadata = {
  title: 'Separação de estoque',
  description: 'Relatório de separação — Laboratório Sobral',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={ubuntu.variable}>
      <body className="bg-gray-100 text-ink print:bg-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
