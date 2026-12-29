import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Tokens do MRP Suprimentos (MRP-SUP/web/src/tokens.css).
      colors: {
        marca: { DEFAULT: '#fb6602', dark: '#d94e00', 50: '#fff1e8' },
        ink: { DEFAULT: '#272727', light: '#6e6e6e' },
        linha: '#e3e3e3',
        fundo: '#f4f4f4',
      },
      backgroundImage: { degrade: 'linear-gradient(135deg, #fb6602, #d94e00)' },
      fontFamily: { painel: ['var(--fonte-ubuntu)', 'system-ui', 'sans-serif'] },
      borderRadius: { nav: '8px', tabela: '10px', cartao: '12px' },
    },
  },
  plugins: [],
};

export default config;
