import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Paleta da marca Laboratório Sobral, como no painel CQ.
      colors: {
        marca: { DEFAULT: '#F37021', dark: '#E0580A', 50: '#FFF4EB' },
        ink: { DEFAULT: '#3D3D3D', light: '#6B6B6B' },
        linha: '#E5E5E5',
      },
    },
  },
  plugins: [],
};

export default config;
