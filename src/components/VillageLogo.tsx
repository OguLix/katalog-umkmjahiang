import { useState } from 'react';

export const DEFAULT_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-10_at_17.24.58_2b4997e0.jpeg';

interface VillageLogoProps {
  /**
   * Path gambar logo resmi KKN 130 Desa Jahiang.
   * Secara default menggunakan logo resmi yang terpasang di folder public/assets/aistudio/.
   */
  logoSrc?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
}

export function VillageLogo({
  logoSrc = DEFAULT_LOGO_SRC,
  size = 'md',
  variant = 'light',
}: VillageLogoProps) {
  const [imgError, setImgError] = useState(false);

  const dimensionClass =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';

  const borderClass =
    variant === 'dark'
      ? 'border-[#F7F5EE]/40 bg-[#F4F0E4]'
      : 'border-[#1B5E3C]/25 bg-[#F4F0E4]';

  if (logoSrc && !imgError) {
    return (
      <div
        className={`${dimensionClass} rounded-full shrink-0 overflow-hidden border ${borderClass} flex items-center justify-center`}
      >
        <img
          src={logoSrc}
          alt="Logo Resmi KKN 130 Desa Jahiang"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover [transform:scale(1.98)_translateY(7.2%)]"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dimensionClass} rounded-full shrink-0 flex items-center justify-center overflow-hidden border ${borderClass}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <circle cx="32" cy="32" r="32" fill="#F7F5EE" />
        <circle cx="41" cy="21" r="8.5" fill="#D97736" />
        <circle cx="41" cy="21" r="5" fill="#EAB308" />
        <path d="M6 46L23 24L37 40L45 31L58 46H6Z" fill="#4A7C59" />
        <path d="M2 52L20 31L34 47L42 39L62 52V64H2V52Z" fill="#1B5E3C" />
        <path
          d="M11 49C20 43 34 43 52 50"
          stroke="#6B8E4E"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
