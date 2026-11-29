import React from 'react';

interface OrnamentProps {
  className?: string;
}

export const BatikBetawiBackground: React.FC<OrnamentProps> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 h-full w-full opacity-[0.045] ${className}`}
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern
        id="betawi-pucuk-rebung"
        width="120"
        height="120"
        patternUnits="userSpaceOnUse"
      >
        {/* Pucuk Rebung / Tumpal central shoot */}
        <path
          d="M60 8 L96 88 L24 88 Z"
          fill="none"
          stroke="#800000"
          strokeWidth="1.2"
        />
        <path
          d="M60 24 L82 80 L38 80 Z"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1"
        />
        <path
          d="M60 44 L70 72 L50 72 Z"
          fill="none"
          stroke="#800000"
          strokeWidth="0.9"
        />
        {/* Inner stem & floral diamond */}
        <line x1="60" y1="8" x2="60" y2="88" stroke="#D4AF37" strokeWidth="0.8" />
        <path
          d="M60 96 L68 106 L60 116 L52 106 Z"
          fill="none"
          stroke="#800000"
          strokeWidth="1"
        />
        {/* Side corner motifs */}
        <path
          d="M0 60 L16 44 L16 76 Z M120 60 L104 44 L104 76 Z"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="0.9"
        />
        <circle cx="16" cy="20" r="2.2" fill="#800000" />
        <circle cx="104" cy="20" r="2.2" fill="#800000" />
        <circle cx="60" cy="4" r="1.8" fill="#D4AF37" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#betawi-pucuk-rebung)" />
  </svg>
);

export const GigiBalangBorder: React.FC<{ flip?: boolean; className?: string }> = ({
  flip = false,
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`w-full overflow-hidden leading-none select-none ${flip ? 'rotate-180' : ''} ${className}`}
  >
    <svg
      className="h-7 w-full sm:h-9"
      preserveAspectRatio="none"
      viewBox="0 0 1200 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="gigi-balang-unit" width="60" height="44" patternUnits="userSpaceOnUse">
          {/* Upper fascia bar */}
          <rect x="0" y="0" width="60" height="4" fill="#800000" fillOpacity="0.85" />
          <line x1="0" y1="6.5" x2="60" y2="6.5" stroke="#D4AF37" strokeWidth="1" />
          {/* Betawi Gigi Balang scalloped arch + pointed tooth */}
          <path
            d="M0 9 H60 L54 24 C49 20 44 20 39 24 L30 41 L21 24 C16 20 11 20 6 24 Z"
            fill="#800000"
            fillOpacity="0.08"
            stroke="#D4AF37"
            strokeWidth="1.2"
          />
          {/* Inner diamond cutout */}
          <path
            d="M30 13 L35 20 L30 27 L25 20 Z"
            fill="none"
            stroke="#800000"
            strokeWidth="1.1"
          />
          <circle cx="30" cy="20" r="1.4" fill="#D4AF37" />
          <circle cx="0" cy="15" r="1.5" fill="#D4AF37" />
          <circle cx="60" cy="15" r="1.5" fill="#D4AF37" />
        </pattern>
      </defs>
      <rect width="1200" height="44" fill="url(#gigi-balang-unit)" />
    </svg>
  </div>
);

export const GigiBalangDivider: React.FC<OrnamentProps> = ({ className = '' }) => (
  <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
    <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#D4AF37]/70 sm:w-16" />
    <svg
      width="120"
      height="22"
      viewBox="0 0 120 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <path
        d="M4 4 H116 M10 4 L18 18 L26 4 L34 18 L42 4 L50 18 L60 4 L70 18 L78 4 L86 18 L94 4 L102 18 L110 4"
        stroke="#D4AF37"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="9" r="1.3" fill="#800000" />
      <circle cx="34" cy="9" r="1.3" fill="#800000" />
      <circle cx="50" cy="9" r="1.3" fill="#800000" />
      <circle cx="70" cy="9" r="1.3" fill="#800000" />
      <circle cx="86" cy="9" r="1.3" fill="#800000" />
      <circle cx="102" cy="9" r="1.3" fill="#800000" />
      <path d="M60 11 L64 16 L60 21 L56 16 Z" fill="#800000" fillOpacity="0.85" />
    </svg>
    <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#D4AF37]/70 sm:w-16" />
  </div>
);

export const KembangKelapeCorner: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}> = ({ position, className = '' }) => {
  const rotationMap: Record<typeof position, string> = {
    'top-left': 'rotate-0',
    'top-right': 'scale-x-[-1]',
    'bottom-left': 'scale-y-[-1]',
    'bottom-right': 'scale-[-1]',
  };

  const posMap: Record<typeof position, string> = {
    'top-left': 'top-4 left-4 sm:top-7 sm:left-7',
    'top-right': 'top-4 right-4 sm:top-7 sm:right-7',
    'bottom-left': 'bottom-4 left-4 sm:bottom-7 sm:left-7',
    'bottom-right': 'bottom-4 right-4 sm:bottom-7 sm:right-7',
  };

  return (
    <svg
      aria-hidden="true"
      width="88"
      height="88"
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none absolute opacity-65 ${posMap[position]} ${rotationMap[position]} ${className}`}
    >
      {/* Corner L-filigree */}
      <path d="M8 72 V14 C8 10.686 10.686 8 14 8 H72" stroke="#D4AF37" strokeWidth="1.2" />
      <path d="M14 54 V16 C14 14.895 14.895 14 16 14 H54" stroke="#800000" strokeOpacity="0.35" strokeWidth="0.9" />
      {/* Radiating Kembang Kelape sprigs */}
      <path d="M18 18 C28 18 42 20 56 28" stroke="#D4AF37" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M18 18 C24 26 35 36 48 48" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M18 18 C18 28 20 42 28 56" stroke="#D4AF37" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M18 18 C32 14 48 14 64 18" stroke="#D4AF37" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M18 18 C14 32 14 48 18 64" stroke="#D4AF37" strokeWidth="0.9" strokeLinecap="round" />
      {/* Coconut-blossom tips */}
      <circle cx="57" cy="28.5" r="2.2" fill="#D4AF37" />
      <circle cx="49" cy="49" r="2.6" fill="#800000" fillOpacity="0.8" stroke="#D4AF37" strokeWidth="1" />
      <circle cx="28.5" cy="57" r="2.2" fill="#D4AF37" />
      <circle cx="65" cy="18" r="1.6" fill="#D4AF37" />
      <circle cx="18" cy="65" r="1.6" fill="#D4AF37" />
      {/* Base floret */}
      <circle cx="18" cy="18" r="3.5" fill="#FDFBF7" stroke="#D4AF37" strokeWidth="1.3" />
      <circle cx="18" cy="18" r="1.3" fill="#800000" />
    </svg>
  );
};

export const OndelOndelMale: React.FC<OrnamentProps> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 80 130"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Kembang Kelape crown */}
    <path d="M40 30 L24 10" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M40 30 L32 6" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M40 30 L40 4" stroke="#D4AF37" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M40 30 L48 6" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M40 30 L56 10" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="24" cy="10" r="1.8" fill="#D4AF37" />
    <circle cx="32" cy="6" r="1.8" fill="#800000" fillOpacity="0.7" />
    <circle cx="40" cy="4" r="2" fill="#D4AF37" />
    <circle cx="48" cy="6" r="1.8" fill="#800000" fillOpacity="0.7" />
    <circle cx="56" cy="10" r="1.8" fill="#D4AF37" />

    {/* Crown band */}
    <path d="M27 32 C32 27 48 27 53 32" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M26 35 H54" stroke="#D4AF37" strokeWidth="1.2" />

    {/* Head silhouette */}
    <path
      d="M27 35 V49 C27 57 33 63 40 63 C47 63 53 57 53 49 V35"
      stroke="#D4AF37"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Ears */}
    <path d="M27 42 C24 42 24 49 27 49" stroke="#D4AF37" strokeWidth="1.2" />
    <path d="M53 42 C56 42 56 49 53 49" stroke="#D4AF37" strokeWidth="1.2" />

    {/* Brows, eyes, moustache */}
    <path d="M31 41 Q34.5 39 38 41" stroke="#800000" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M42 41 Q45.5 39 49 41" stroke="#800000" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="34.5" cy="44.5" r="1.3" fill="#D4AF37" />
    <circle cx="45.5" cy="44.5" r="1.3" fill="#D4AF37" />
    <path d="M40 45 V50" stroke="#D4AF37" strokeWidth="1" strokeLinecap="round" />
    <path d="M33 53 C36 51.5 39 52 40 53.5 C41 52 44 51.5 47 53" stroke="#800000" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M36 56.5 Q40 58 44 56.5" stroke="#D4AF37" strokeWidth="1.1" strokeLinecap="round" />

    {/* Collar & Beskap / Selendang body */}
    <path d="M34 63 L40 68 L46 63" stroke="#D4AF37" strokeWidth="1.2" />
    <path
      d="M20 120 L23 73 C24 67 30 64 35 64 H45 C50 64 56 67 57 73 L60 120"
      stroke="#D4AF37"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Sash & decorative front */}
    <path d="M27 67 L54 114" stroke="#800000" strokeOpacity="0.65" strokeWidth="1.3" />
    <path d="M40 68 V118" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2 3" />
    {/* Bottom Gigi Balang hem */}
    <path d="M21 116 L26 111 L31 116 L36 111 L41 116 L46 111 L51 116 L56 111 L59 116" stroke="#D4AF37" strokeWidth="1.1" />
  </svg>
);

export const OndelOndelFemale: React.FC<OrnamentProps> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 80 130"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Kembang Kelape crown */}
    <path d="M40 30 L25 11" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M40 30 L32 6" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M40 30 L40 4" stroke="#D4AF37" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M40 30 L48 6" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M40 30 L55 11" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="25" cy="11" r="1.8" fill="#D4AF37" />
    <circle cx="32" cy="6" r="1.8" fill="#800000" fillOpacity="0.7" />
    <circle cx="40" cy="4" r="2" fill="#D4AF37" />
    <circle cx="48" cy="6" r="1.8" fill="#800000" fillOpacity="0.7" />
    <circle cx="55" cy="11" r="1.8" fill="#D4AF37" />

    {/* Ornamental floral tiara */}
    <path d="M27 33 Q40 25 53 33" stroke="#D4AF37" strokeWidth="1.5" />
    <circle cx="40" cy="28" r="2.2" fill="#800000" fillOpacity="0.75" stroke="#D4AF37" strokeWidth="0.9" />
    <circle cx="32" cy="30" r="1.5" fill="#D4AF37" />
    <circle cx="48" cy="30" r="1.5" fill="#D4AF37" />

    {/* Head silhouette */}
    <path
      d="M28 35 V49 C28 57 33.5 63 40 63 C46.5 63 52 57 52 49 V35"
      stroke="#D4AF37"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Earrings */}
    <circle cx="26" cy="48" r="1.8" stroke="#D4AF37" strokeWidth="1.1" />
    <circle cx="54" cy="48" r="1.8" stroke="#D4AF37" strokeWidth="1.1" />

    {/* Graceful lashes, eyes, gentle smile */}
    <path d="M31.5 42.5 Q34.5 40.5 37.5 42.5" stroke="#D4AF37" strokeWidth="1.1" strokeLinecap="round" />
    <path d="M42.5 42.5 Q45.5 40.5 48.5 42.5" stroke="#D4AF37" strokeWidth="1.1" strokeLinecap="round" />
    <circle cx="34.5" cy="45" r="1.2" fill="#D4AF37" />
    <circle cx="45.5" cy="45" r="1.2" fill="#D4AF37" />
    <path d="M40 45.5 V50" stroke="#D4AF37" strokeWidth="1" strokeLinecap="round" />
    <path d="M36 55 Q40 57.8 44 55" stroke="#800000" strokeWidth="1.2" strokeLinecap="round" />

    {/* Necklace & Kebaya Encim silhouette */}
    <path d="M33 64 Q40 70 47 64" stroke="#D4AF37" strokeWidth="1.2" />
    <circle cx="40" cy="68" r="1.4" fill="#800000" fillOpacity="0.8" />
    <path
      d="M21 120 L24 73 C25 67 30 64 35 64 H45 C50 64 55 67 56 73 L59 120"
      stroke="#D4AF37"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Draped Selendang */}
    <path d="M52 66 L26 114" stroke="#800000" strokeOpacity="0.65" strokeWidth="1.3" />
    <path d="M35 76 C38 79 42 79 45 76" stroke="#D4AF37" strokeWidth="1" />
    {/* Bottom Gigi Balang hem */}
    <path d="M22 116 L27 111 L32 116 L37 111 L42 116 L47 111 L52 116 L57 111" stroke="#D4AF37" strokeWidth="1.1" />
  </svg>
);

export const OndelOndelDivider: React.FC<OrnamentProps> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`my-9 flex items-center justify-center gap-3 sm:my-14 sm:gap-6 ${className}`}
  >
    <span className="h-px flex-1 max-w-[90px] bg-gradient-to-r from-transparent to-[#D4AF37]/60" />
    <div className="flex items-end gap-2">
      <OndelOndelMale className="h-[88px] w-[55px] sm:h-20 sm:w-12" />
      <span className="mb-6 h-1.5 w-1.5 rotate-45 bg-[#800000]" />
      <OndelOndelFemale className="h-[88px] w-[55px] sm:h-20 sm:w-12" />
    </div>
    <span className="h-px flex-1 max-w-[90px] bg-gradient-to-l from-transparent to-[#D4AF37]/60" />
  </div>
);
