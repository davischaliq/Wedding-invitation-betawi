import React, { useState } from 'react';

interface HeritageImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const HeritageImage: React.FC<HeritageImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel = 'Potret Mempelai',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FDFBF7] via-[#F4ECE1] to-[#EADBC8] p-4 text-center ${className}`}
      >
        <svg
          aria-hidden="true"
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-2 text-[#D4AF37]"
        >
          <path
            d="M18 4L22 14L32 18L22 22L18 32L14 22L4 18L14 14L18 4Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="18" cy="18" r="2.5" fill="#800000" />
        </svg>
        <span className="font-serif text-xs text-[#800000]">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
