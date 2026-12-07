import React, { useState, useEffect } from 'react';
import { Product } from '../data/menuData';
import { getProductImage } from '../data/productimages';

interface CategoryIllustrationProps {
  product: Product;
  variantId?: string;
  imageSrc?: string;
  className?: string;
}

/**
 * Renders the product photo from `getProductImage(product.id, variantId)` or `product.imageUrl`
 * with full-bleed object-cover styling and resilient fallback to a warm Indonesian culinary SVG.
 */
export const CategoryIllustration: React.FC<CategoryIllustrationProps> = ({
  product,
  variantId,
  imageSrc,
  className = '',
}) => {
  const resolvedImage =
    imageSrc || getProductImage(product.id, variantId) || product.imageUrl;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [resolvedImage]);

  if (resolvedImage && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F3ECE1] ${className}`}>
        <img
          src={resolvedImage}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  // Bespoke Indonesian culinary vector illustration fallback per category / subCategory
  const renderSvgVisual = () => {
    if (product.categoryId === 'tumpeng') {
      const isKotak = product.id === 'tumpeng-wadah-kotak';
      const isMika = product.id === 'tumpeng-selametan-mika';
      return (
        <svg
          viewBox="0 0 240 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="240" height="150" fill="#F6EFE4" />
          <circle cx="120" cy="82" r="58" fill="#EFE3D0" />
          <path d="M52 112L66 94L80 112H52Z" fill="#2E6F3E" />
          <path d="M72 112L86 92L100 112H72Z" fill="#3B7A47" />
          <path d="M140 112L154 92L168 112H140Z" fill="#3B7A47" />
          <path d="M160 112L174 94L188 112H160Z" fill="#2E6F3E" />

          <path
            d="M120 28L82 108H158L120 28Z"
            fill="#E8AC2E"
            stroke="#C78C18"
            strokeWidth="2"
          />
          <path d="M120 26L109 48H131L120 26Z" fill="#2E6F3E" />
          <circle cx="120" cy="24" r="4" fill="#D92B1C" />

          <circle cx="88" cy="105" r="9" fill="#C86D28" />
          <circle cx="105" cy="107" r="8" fill="#D92B1C" />
          <circle cx="135" cy="107" r="8" fill="#D92B1C" />
          <circle cx="152" cy="105" r="9" fill="#C86D28" />
          <ellipse cx="120" cy="108" rx="14" ry="6" fill="#F7D469" />

          {isKotak ? (
            <g>
              <rect
                x="44"
                y="108"
                width="152"
                height="22"
                rx="4"
                fill="#A97442"
                stroke="#7B5129"
                strokeWidth="2"
              />
              <path
                d="M54 108V130M66 108V130M78 108V130M90 108V130M102 108V130M114 108V130M126 108V130M138 108V130M150 108V130M162 108V130M174 108V130M186 108V130"
                stroke="#7B5129"
                strokeWidth="1.5"
              />
            </g>
          ) : (
            <g>
              <ellipse
                cx="120"
                cy="115"
                rx={isMika ? '68' : '78'}
                ry="12"
                fill="#C58B4E"
                stroke="#8C5B2B"
                strokeWidth="2"
              />
              {isMika && (
                <path
                  d="M54 112C54 62 186 62 186 112"
                  stroke="#FFFFFF"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              )}
            </g>
          )}
        </svg>
      );
    }

    if (product.categoryId === 'bento') {
      return (
        <svg
          viewBox="0 0 240 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="240" height="150" fill="#F7EFE6" />
          <circle cx="120" cy="75" r="56" fill="#EFE1D1" />
          <rect
            x="54"
            y="30"
            width="132"
            height="92"
            rx="16"
            fill="#4A3B2C"
          />
          <rect
            x="60"
            y="36"
            width="60"
            height="80"
            rx="10"
            fill="#FAF7F2"
          />
          <rect
            x="124"
            y="36"
            width="56"
            height="38"
            rx="9"
            fill="#FAF7F2"
          />
          <rect
            x="124"
            y="78"
            width="56"
            height="38"
            rx="9"
            fill="#FAF7F2"
          />
          <circle cx="90" cy="76" r="22" fill="#F4C145" />
          <circle cx="75" cy="59" r="7" fill="#F4C145" />
          <circle cx="105" cy="59" r="7" fill="#F4C145" />
          <circle cx="83" cy="73" r="2.5" fill="#4A3B2C" />
          <circle cx="97" cy="73" r="2.5" fill="#4A3B2C" />
          <ellipse cx="78" cy="78" rx="3" ry="1.8" fill="#D92B1C" fillOpacity="0.6" />
          <ellipse cx="102" cy="78" rx="3" ry="1.8" fill="#D92B2C" fillOpacity="0.6" />
          <path
            d="M86 80Q90 84 94 80"
            stroke="#4A3B2C"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="140" cy="55" r="10" fill="#D92B1C" />
          <circle cx="140" cy="55" r="4" fill="#F4C145" />
          <rect x="155" y="45" width="18" height="11" rx="4" fill="#D49B27" />
          <rect x="153" y="58" width="18" height="11" rx="4" fill="#C4861C" />
          <path
            d="M132 95C136 90 142 100 146 95C150 90 156 100 160 95"
            stroke="#D49B27"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="166" cy="98" r="8" fill="#3B7A47" />
        </svg>
      );
    }

    if (product.categoryId === 'tradisional') {
      const isGudangan = product.subCategory === 'Nasi Bancakan Gudangan';
      const isLiwetan = product.subCategory === 'Nasi Liwetan';
      const riceColor = isGudangan ? '#FFFFFF' : isLiwetan ? '#F5EFE6' : '#EAB338';
      const riceStroke = isGudangan ? '#D5C9B8' : isLiwetan ? '#C9B9A3' : '#C68F1B';

      return (
        <svg
          viewBox="0 0 240 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="240" height="150" fill="#F5EDE1" />
          <circle cx="120" cy="76" r="56" fill="#EAE0D0" />
          <ellipse cx="120" cy="84" rx="64" ry="44" fill="#3B7A47" />
          <ellipse cx="120" cy="84" rx="56" ry="37" fill="#2E6338" />
          <circle
            cx="120"
            cy="78"
            r="24"
            fill={riceColor}
            stroke={riceStroke}
            strokeWidth="2"
          />
          <circle cx="84" cy="72" r="11" fill="#C86D28" />
          <circle cx="155" cy="72" r="11" fill="#D92B1C" />
          <ellipse cx="94" cy="101" rx="13" ry="8" fill="#648C45" />
          <ellipse cx="146" cy="101" rx="13" ry="8" fill="#D49B27" />
          <circle cx="120" cy="50" r="9" fill="#FAF7F2" />
          <circle cx="120" cy="50" r="5" fill="#E89A25" />
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 240 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="240" height="150" fill="#F6EFE5" />
        <circle cx="120" cy="75" r="55" fill="#EDE2D3" />
        <rect
          x="56"
          y="28"
          width="128"
          height="94"
          rx="12"
          fill="#FFFFFF"
          stroke="#D7C8B6"
          strokeWidth="2.5"
        />
        <line x1="120" y1="28" x2="120" y2="122" stroke="#E5DACB" strokeWidth="2" />
        <line x1="56" y1="75" x2="184" y2="75" stroke="#E5DACB" strokeWidth="2" />
        <circle
          cx="88"
          cy="52"
          r="17"
          fill={product.id === 'nasibox-4' ? '#EAB338' : '#F7F4EE'}
          stroke="#D7C8B6"
          strokeWidth="1.5"
        />
        <ellipse cx="152" cy="52" rx="19" ry="13" fill="#C86D28" />
        <circle cx="146" cy="50" r="4" fill="#D92B1C" />
        <circle cx="82" cy="97" r="9" fill="#3B7A47" />
        <circle cx="96" cy="100" r="8" fill="#E89A25" />
        <circle cx="145" cy="98" r="11" fill="#F2D7A1" />
        <circle cx="164" cy="98" r="6" fill="#D92B1C" />
      </svg>
    );
  };

  return (
    <div className={`relative overflow-hidden bg-[#F6EFE4] ${className}`}>
      {renderSvgVisual()}
    </div>
  );
};
