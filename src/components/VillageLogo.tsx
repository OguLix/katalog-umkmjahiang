import { useEffect, useState } from 'react';

export const DEFAULT_LOGO_SRC = `${import.meta.env.BASE_URL}images/logo-kkn130.png`;
export const DESA_JAHIANG_LOGO_SRC = `${import.meta.env.BASE_URL}images/logo-desa-jahiang.png`;

interface VillageLogoProps {
  logoSrc?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
}

export function DesaJahiangLogo({
  logoSrc = DESA_JAHIANG_LOGO_SRC,
  size = 'md',
}: {
  logoSrc?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoSrc]);

  const sizeClass =
    size === 'sm' ? 'h-9 w-auto' : size === 'lg' ? 'h-12 w-auto' : 'h-10 w-auto';

  if (imgError) return null;

  return (
    <img
      src={logoSrc}
      alt="Logo Resmi Desa Jahiang"
      width={240}
      height={296}
      decoding="async"
      onError={() => setImgError(true)}
      className={`${sizeClass} shrink-0 object-contain`}
    />
  );
}

export function VillageLogo({
  logoSrc = DEFAULT_LOGO_SRC,
  size = 'md',
  variant = 'light',
}: VillageLogoProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoSrc]);

  const dimensionClass =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  const ringClass =
    variant === 'dark'
      ? 'ring-1 ring-white/30 bg-[#F4F0E4]'
      : 'ring-1 ring-[#1B5E3C]/20 bg-[#F4F0E4]';

  if (logoSrc && !imgError) {
    return (
      <img
        src={logoSrc}
        alt="Logo KKN 130 Desa Jahiang"
        width={size === 'sm' ? 36 : size === 'lg' ? 48 : 40}
        height={size === 'sm' ? 36 : size === 'lg' ? 48 : 40}
        decoding="async"
        onError={() => setImgError(true)}
        className={`${dimensionClass} rounded-full shrink-0 object-cover ${ringClass}`}
      />
    );
  }

  return (
    <div
      className={`${dimensionClass} rounded-full shrink-0 flex items-center justify-center overflow-hidden ${ringClass}`}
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
        <path d="M6 46L23 24L37 40L45 31L58 46H6Z" fill="#3B6649" />
        <path d="M2 52L20 31L34 47L42 39L62 52V64H2V52Z" fill="#1B5E3C" />
      </svg>
    </div>
  );
}
