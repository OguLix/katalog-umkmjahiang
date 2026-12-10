import { useEffect, useState } from 'react';
import type { FallbackTema } from '../data/umkmData';

interface UmkmVisualProps {
  foto?: string;
  alt: string;
  fallbackTema: FallbackTema;
  namaUsaha: string;
  className?: string;
  imageClassName?: string;
}

export function UmkmVisual({
  foto,
  alt,
  fallbackTema,
  namaUsaha,
  className = '',
  imageClassName = '',
}: UmkmVisualProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [foto]);

  const shouldShowPhoto = Boolean(foto && foto.trim().length > 0 && !hasError);

  if (shouldShowPhoto) {
    return (
      <div className={`relative overflow-hidden bg-[#EDE9DC] ${className}`}>
        <img
          src={foto}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover ${imageClassName}`}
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
  switch (tema) {
    case 'kuliner-keripik':
      return (
        <div className="w-full h-full bg-[#EFE9D8] relative flex items-center justify-center">
          <svg
            viewBox="0 0 400 300"
            className="w-full h-full object-cover"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="400" height="300" fill="#EFE9D8" />
            {/* Motif anyaman latar halus */}
            <path
              d="M0 230 Q200 185 400 235 L400 300 L0 300 Z"
              fill="#E2D9C2"
            />
            <circle cx="330" cy="65" r="78" fill="#D97736" fillOpacity="0.14" />
            <circle cx="70" cy="245" r="90" fill="#4A7C59" fillOpacity="0.12" />
            {/* Daun pisang stilasi */}
            <path
              d="M85 190 C115 110 240 88 320 120 C275 182 180 220 85 190 Z"
              fill="#4A7C59"
            />
            <path
              d="M88 188 C165 152 240 135 315 121"
              stroke="#6B8E4E"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Keping keripik pisang keemasan */}
            <ellipse
              cx="178"
              cy="158"
              rx="42"
              ry="22"
              transform="rotate(-14 178 158)"
              fill="#EAB308"
              stroke="#B45309"
              strokeWidth="2.5"
            />
            <ellipse
              cx="178"
              cy="158"
              rx="26"
              ry="11"
              transform="rotate(-14 178 158)"
              fill="#FDE047"
              fillOpacity="0.55"
            />
            <ellipse
              cx="236"
              cy="148"
              rx="40"
              ry="21"
              transform="rotate(12 236 148)"
              fill="#D97736"
              stroke="#9A3412"
              strokeWidth="2.5"
            />
            <ellipse
              cx="236"
              cy="148"
              rx="24"
              ry="10"
              transform="rotate(12 236 148)"
              fill="#F59E0B"
              fillOpacity="0.7"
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
            {/* Garis bingkai editorial */}
            <rect
              x="16"
              y="16"
              width="368"
              height="268"
              rx="8"
              fill="none"
              stroke="#1B5E3C"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
          </svg>
          <span className="sr-only">{namaUsaha}</span>
        </div>
      );

    case 'kerajinan-tas':
      return (
        <div className="w-full h-full bg-[#ECE7D9] relative flex items-center justify-center">
          <svg
            viewBox="0 0 400 300"
            className="w-full h-full object-cover"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="400" height="300" fill="#ECE7D9" />
            {/* Pola anyaman bambu kepang diagonal halus */}
            <defs>
              <pattern
                id="bambooWeave"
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
            <rect width="400" height="300" fill="url(#bambooWeave)" />
            <circle cx="200" cy="155" r="96" fill="#F7F5EE" fillOpacity="0.88" />
            {/* Pegangan tas anyaman */}
            <path
              d="M168 122 C168 88 232 88 232 122"
              fill="none"
              stroke="#1B5E3C"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Badan tas anyaman bambu */}
            <path
              d="M132 124 H268 L254 222 C252 232 244 238 234 238 H166 C156 238 148 232 146 222 L132 124 Z"
              fill="#D97736"
            />
            {/* Garis tekstur anyaman pada badan tas */}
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
            {/* Aksen daun bambu */}
            <path
              d="M274 96 C298 78 320 84 316 108 C295 114 282 110 274 96 Z"
              fill="#4A7C59"
            />
            <path
              d="M268 114 C288 106 306 116 300 132 C284 134 273 127 268 114 Z"
              fill="#6B8E4E"
            />
            <rect
              x="16"
              y="16"
              width="368"
              height="268"
              rx="8"
              fill="none"
              stroke="#1B5E3C"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
          </svg>
          <span className="sr-only">{namaUsaha}</span>
        </div>
      );

    case 'jasa-konveksi':
      return (
        <div className="w-full h-full bg-[#E8ECE6] relative flex items-center justify-center">
          <svg
            viewBox="0 0 400 300"
            className="w-full h-full object-cover"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="400" height="300" fill="#E8ECE6" />
            {/* Garis jahitan dekoratif */}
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
            {/* Gulungan benang */}
            <rect
              x="146"
              y="112"
              width="48"
              height="76"
              rx="6"
              fill="#1B5E3C"
            />
            <rect x="138" y="102" width="64" height="12" rx="4" fill="#D97736" />
            <rect x="138" y="186" width="64" height="12" rx="4" fill="#D97736" />
            <path
              d="M148 128 H192 M148 144 H192 M148 160 H192 M148 176 H192"
              stroke="#6B8E4E"
              strokeWidth="2.5"
            />
            {/* Kain & kancing emas */}
            <path
              d="M214 114 H266 C272 114 276 118 276 124 V184 C276 190 272 194 266 194 H214 Z"
              fill="#4A7C59"
            />
            <circle cx="245" cy="154" r="16" fill="#EAB308" />
            <circle cx="240" cy="149" r="2.2" fill="#1F2922" />
            <circle cx="250" cy="149" r="2.2" fill="#1F2922" />
            <circle cx="240" cy="159" r="2.2" fill="#1F2922" />
            <circle cx="250" cy="159" r="2.2" fill="#1F2922" />
            {/* Benang melengkung */}
            <path
              d="M194 182 C215 212 272 216 306 184"
              fill="none"
              stroke="#D97736"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="16"
              y="16"
              width="368"
              height="268"
              rx="8"
              fill="none"
              stroke="#1B5E3C"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
          </svg>
          <span className="sr-only">{namaUsaha}</span>
        </div>
      );

    case 'hasil-bumi-padi':
    default:
      return (
        <div className="w-full h-full bg-[#ECEAD9] relative flex items-center justify-center">
          <svg
            viewBox="0 0 400 300"
            className="w-full h-full object-cover"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="400" height="300" fill="#ECEAD9" />
            {/* Matahari pagi */}
            <circle cx="290" cy="84" r="46" fill="#EAB308" fillOpacity="0.32" />
            <circle cx="290" cy="84" r="28" fill="#D97736" fillOpacity="0.45" />
            {/* Perbukitan terasering Sindangpalay */}
            <path
              d="M0 198 C95 162 185 165 275 198 C330 218 368 206 400 194 V300 H0 Z"
              fill="#4A7C59"
            />
            <path
              d="M0 232 C110 202 225 206 400 240 V300 H0 Z"
              fill="#1B5E3C"
            />
            {/* Bulir padi keemasan */}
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
            <rect
              x="16"
              y="16"
              width="368"
              height="268"
              rx="8"
              fill="none"
              stroke="#1B5E3C"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
          </svg>
          <span className="sr-only">{namaUsaha}</span>
        </div>
      );
  }
}
