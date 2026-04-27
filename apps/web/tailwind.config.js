import { zanzaPreset } from '@zanza/ui/tailwind';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [zanzaPreset],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
};
