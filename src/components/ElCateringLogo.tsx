import React, { useState } from 'react';
import { PRODUCT_IMAGES } from '../data/productimages';

interface ElCateringLogoProps {
  size?: number;
  className?: string;
}

/**
 * Logo ELcatering menggunakan PRODUCT_IMAGES["logo-elcatering"]
 * dengan fallback SVG vektor jika diperlukan.
 */
export const ElCateringLogo: React.FC<ElCateringLogoProps> = ({
  size = 44,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const logoSrc = PRODUCT_IMAGES['logo-elcatering'];

  if (logoSrc && !imgError) {
    return (
      <img
        src={logoSrc}
        alt="Logo ELcatering"
        width={size}
        height={size}
        onError={() => setImgError(true)}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-full object-cover shadow-xs ${className}`}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="Logo ELcatering"
    >
      <circle cx="50" cy="50" r="48" fill="#D92B1C" />
      <circle
        cx="50"
        cy="50"
        r="43.5"
        stroke="#FAF7F2"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <path
        d="M44 26L82 15"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M46 17L83 25"
        stroke="#D49B27"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M46 17L83 25"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M21 59C26 59 38 53 39 44C39.8 37.5 34.5 34 29 35.5C22.5 37.2 18.5 46.5 20.5 57.5C22.5 68.5 32.5 73.5 43 68.5C52.5 64 59.5 50.5 63.5 34.5C65.5 26.5 65 20 62 20C58.5 20 54.5 29 53.5 43.5C52.5 58 56 71 65.5 72.5C72.5 73.6 78.5 68 81.5 61.5"
        stroke="#FFFFFF"
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
