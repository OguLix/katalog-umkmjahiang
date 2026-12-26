import { useEffect, useId, useState } from 'react';
import type { FallbackTema } from '../data/umkmData';

interface UmkmVisualProps {
  foto?: string;
  alt: string;
  fallbackTema: FallbackTema;
  namaUsaha: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
}

export function UmkmVisual({
  foto,
  alt,
  fallbackTema,
  namaUsaha,
  className = '',
  imageClassName = '',
  priority = false,
  fit = 'cover',
}: UmkmVisualProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [foto]);

  const shouldShowPhoto = Boolean(foto && foto.trim().length > 0 && !hasError);

  if (shouldShowPhoto) {
    const isContain = fit === 'contain';
    return (
      <div
        className={`relative overflow-hidden ${
          isContain ? 'bg-white p-2.5 sm:p-3' : 'bg-[#EDE9DC]'
        } ${className}`}
      >
        <img
          src={foto}
          alt={alt}
          width={isContain ? 800 : 960}
          height={isContain ? 800 : 717}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setHasError(true)}
          className={`w-full h-full ${
            isContain ? 'object-contain' : 'object-cover'
          } ${imageClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      <FallbackArtwork tema={fallbackTema} namaUsaha={namaUsaha} />
    </div>
  );
}

function FallbackArtwork({
  tema,
  namaUsaha,
}: {
  tema: FallbackTema;
  namaUsaha: string;
}) {
  const rawId = useId();
  const patternId = `pattern-${rawId.replace(/:/g, '')}`;

  const wrap = (bg: string, children: React.ReactNode) => (
    <div
      className="w-full h-full relative flex items-center justify-center"
      style={{ backgroundColor: bg }}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="400" height="300" fill={bg} />
        {children}
        <rect
          x="16"
          y="16"
          width="368"
          height="268"
          rx="8"
          fill="none"
          stroke="#1B5E3C"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />
      </svg>
      <span className="sr-only">{namaUsaha}</span>
    </div>
  );

  switch (tema) {
    case 'kuliner-sale':
      return wrap(
        '#F2ECDB',
        <>
          <circle cx="318" cy="70" r="76" fill="#D97736" fillOpacity="0.12" />
          <path
            d="M72 204 C118 118 250 100 330 132 C282 192 178 228 72 204 Z"
            fill="#3B6649"
          />
          <path
            d="M76 202 C164 162 246 144 324 132"
            stroke="#6B8E4E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M128 166 C168 134 228 122 276 138 C286 142 282 158 268 162 C218 176 164 186 128 178 Z"
            fill="#A64B17"
          />
          <path
            d="M140 156 C180 132 232 126 266 140"
            stroke="#D97736"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M146 190 C186 160 242 152 284 168 C294 172 290 186 276 190 C226 204 178 210 146 202 Z"
            fill="#8F3F12"
          />
        </>
      );

    case 'kuliner-keripik':
      return wrap(
        '#EFE9D8',
        <>
          <path
            d="M0 230 Q200 185 400 235 L400 300 L0 300 Z"
            fill="#E2D9C2"
          />
          <circle cx="330" cy="65" r="78" fill="#D97736" fillOpacity="0.14" />
          <circle cx="70" cy="245" r="90" fill="#3B6649" fillOpacity="0.12" />
          <path
            d="M85 190 C115 110 240 88 320 120 C275 182 180 220 85 190 Z"
            fill="#3B6649"
          />
          <ellipse
            cx="178"
            cy="158"
            rx="42"
            ry="22"
            transform="rotate(-14 178 158)"
            fill="#EAB308"
            stroke="#A64B17"
            strokeWidth="2.5"
          />
          <ellipse
            cx="236"
            cy="148"
            rx="40"
            ry="21"
            transform="rotate(12 236 148)"
            fill="#D97736"
            stroke="#8F3F12"
            strokeWidth="2.5"
          />
          <ellipse
            cx="206"
            cy="182"
            rx="38"
            ry="19"
            transform="rotate(-4 206 182)"
            fill="#EAB308"
            stroke="#92400E"
            strokeWidth="2.5"
          />
        </>
      );

    case 'kuliner-roti':
      return wrap(
        '#F3ECE0',
        <>
          <circle cx="200" cy="154" r="88" fill="#EAB308" fillOpacity="0.16" />
          <rect x="108" y="198" width="184" height="14" rx="7" fill="#3B6649" />
          <path
            d="M126 196 C120 144 150 108 200 108 C250 108 280 144 274 196 Z"
            fill="#D97736"
          />
          <path
            d="M140 196 C136 154 160 124 200 124 C240 124 264 154 260 196 Z"
            fill="#E8A252"
          />
          <path
            d="M168 130 L158 154 M200 124 L200 152 M232 130 L242 154"
            stroke="#9A4414"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M174 88 C170 76 178 68 174 58 M200 84 C196 72 204 64 200 54 M226 88 C222 76 230 68 226 58"
            stroke="#A64B17"
            strokeOpacity="0.45"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      );

    case 'kerajinan-bambu':
      return wrap(
        '#ECE8DA',
        <>
          <defs>
            <pattern
              id={patternId}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 12 L12 0 L24 12 L12 24 Z"
                fill="none"
                stroke="#1B5E3C"
                strokeOpacity="0.1"
                strokeWidth="1.2"
              />
            </pattern>
          </defs>
          <rect width="400" height="300" fill={`url(#${patternId})`} />
          <circle cx="200" cy="152" r="88" fill="#F7F5EE" fillOpacity="0.9" />
          {/* Boboko / bakul bambu */}
          <ellipse cx="200" cy="126" rx="68" ry="18" fill="#D97736" />
          <ellipse cx="200" cy="126" rx="58" ry="12" fill="#A64B17" />
          <path
            d="M132 126 L152 202 C156 214 176 220 200 220 C224 220 244 214 248 202 L268 126 Z"
            fill="#C98A42"
          />
          <path
            d="M140 154 H260 M146 180 H254"
            stroke="#F7F5EE"
            strokeWidth="2.2"
            strokeOpacity="0.7"
          />
          <path
            d="M168 128 L174 218 M200 130 V220 M232 128 L226 218"
            stroke="#8F561E"
            strokeWidth="2"
            strokeOpacity="0.55"
          />
        </>
      );

    case 'kerajinan-tas':
      return wrap(
        '#ECE7D9',
        <>
          <defs>
            <pattern
              id={patternId}
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 14 L14 0 L28 14 L14 28 Z"
                fill="none"
                stroke="#1B5E3C"
                strokeOpacity="0.09"
                strokeWidth="1.4"
              />
              <path
                d="M7 7 L21 21 M21 7 L7 21"
                stroke="#D97736"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="400" height="300" fill={`url(#${patternId})`} />
          <circle cx="200" cy="155" r="96" fill="#F7F5EE" fillOpacity="0.88" />
          <path
            d="M168 122 C168 88 232 88 232 122"
            fill="none"
            stroke="#1B5E3C"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M132 124 H268 L254 222 C252 232 244 238 234 238 H166 C156 238 148 232 146 222 L132 124 Z"
            fill="#D97736"
          />
          <path
            d="M140 150 H260 M144 176 H256 M148 202 H252"
            stroke="#F7F5EE"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
          <path
            d="M168 124 L174 238 M200 124 V238 M232 124 L226 238"
            stroke="#9A3412"
            strokeWidth="2"
            strokeOpacity="0.45"
          />
          <path
            d="M274 96 C298 78 320 84 316 108 C295 114 282 110 274 96 Z"
            fill="#3B6649"
          />
        </>
      );

    case 'hasil-bumi-kopi':
      return wrap(
        '#ECE8DE',
        <>
          <circle cx="200" cy="152" r="88" fill="#1B5E3C" fillOpacity="0.08" />
          {/* Cangkir kopi */}
          <path
            d="M136 144 H238 V186 C238 210 218 224 187 224 C156 224 136 210 136 186 Z"
            fill="#1B5E3C"
          />
          <path
            d="M238 154 H252 C266 154 274 164 274 174 C274 186 266 196 252 196 H238"
            fill="none"
            stroke="#1B5E3C"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <ellipse cx="187" cy="144" rx="51" ry="10" fill="#6B3E26" />
          {/* Gula aren cetak di samping */}
          <rect x="218" y="198" width="56" height="24" rx="10" fill="#A64B17" />
          <path
            d="M168 122 C164 108 174 100 170 86 M192 118 C188 104 198 96 194 82 M214 122 C210 108 220 100 216 86"
            stroke="#3B6649"
            strokeOpacity="0.5"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      );

    case 'jasa-konveksi':
      return wrap(
        '#E8ECE6',
        <>
          <path
            d="M36 62 H364"
            stroke="#1B5E3C"
            strokeOpacity="0.2"
            strokeWidth="1.8"
            strokeDasharray="7 6"
          />
          <path
            d="M36 238 H364"
            stroke="#1B5E3C"
            strokeOpacity="0.2"
            strokeWidth="1.8"
            strokeDasharray="7 6"
          />
          <circle cx="200" cy="150" r="82" fill="#F7F5EE" />
          <rect x="146" y="112" width="48" height="76" rx="6" fill="#1B5E3C" />
          <rect x="138" y="102" width="64" height="12" rx="4" fill="#D97736" />
          <rect x="138" y="186" width="64" height="12" rx="4" fill="#D97736" />
          <path
            d="M148 128 H192 M148 144 H192 M148 160 H192 M148 176 H192"
            stroke="#6B8E4E"
            strokeWidth="2.5"
          />
          <path
            d="M214 114 H266 C272 114 276 118 276 124 V184 C276 190 272 194 266 194 H214 Z"
            fill="#3B6649"
          />
          <circle cx="245" cy="154" r="16" fill="#EAB308" />
          <circle cx="240" cy="149" r="2.2" fill="#1F2922" />
          <circle cx="250" cy="149" r="2.2" fill="#1F2922" />
          <circle cx="240" cy="159" r="2.2" fill="#1F2922" />
          <circle cx="250" cy="159" r="2.2" fill="#1F2922" />
          <path
            d="M194 182 C215 212 272 216 306 184"
            fill="none"
            stroke="#D97736"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      );

    case 'hasil-bumi-padi':
    default:
      return wrap(
        '#ECEAD9',
        <>
          <circle cx="290" cy="84" r="46" fill="#EAB308" fillOpacity="0.32" />
          <circle cx="290" cy="84" r="28" fill="#D97736" fillOpacity="0.45" />
          <path
            d="M0 198 C95 162 185 165 275 198 C330 218 368 206 400 194 V300 H0 Z"
            fill="#3B6649"
          />
          <path
            d="M0 232 C110 202 225 206 400 240 V300 H0 Z"
            fill="#1B5E3C"
          />
          <path
            d="M162 238 C164 176 178 124 218 82"
            stroke="#1B5E3C"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="196"
            cy="112"
            rx="13"
            ry="6"
            transform="rotate(-38 196 112)"
            fill="#EAB308"
          />
          <ellipse
            cx="214"
            cy="126"
            rx="13"
            ry="6"
            transform="rotate(24 214 126)"
            fill="#D97736"
          />
          <ellipse
            cx="182"
            cy="138"
            rx="13"
            ry="6"
            transform="rotate(-34 182 138)"
            fill="#EAB308"
          />
          <ellipse
            cx="202"
            cy="154"
            rx="13"
            ry="6"
            transform="rotate(20 202 154)"
            fill="#EAB308"
          />
          <ellipse
            cx="172"
            cy="166"
            rx="12"
            ry="5.5"
            transform="rotate(-30 172 166)"
            fill="#D97736"
          />
        </>
      );
  }
}
