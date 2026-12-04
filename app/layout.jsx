import { Inter } from 'next/font/google';
import '../src/styles.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  title: 'HireLens — Live interview intelligence in your browser',
  description: 'Capture conversations, identify meaningful evidence, and create structured candidate evaluations — all from your browser.',
};

const THEME_BOOT_SCRIPT = `
(function () {
  try {
    var pref = localStorage.getItem('hirelens-theme');
    var theme = pref === 'dark' ? 'dark'
      : pref === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark'
      : 'light';
    document.documentElement.dataset.theme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}