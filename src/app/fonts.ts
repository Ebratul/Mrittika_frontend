import { Anek_Bangla, Fraunces, Manrope, Tiro_Bangla } from 'next/font/google';

// Exposed as CSS variables; globals.css picks the stack for the page's language.
export const fraunces = Fraunces({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-fraunces',
  display: 'swap',
});
export const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });
export const tiroBangla = Tiro_Bangla({
  subsets: ['bengali'],
  weight: '400',
  variable: '--font-tiro-bangla',
  display: 'swap',
});
export const anekBangla = Anek_Bangla({
  subsets: ['bengali'],
  variable: '--font-anek-bangla',
  display: 'swap',
});
