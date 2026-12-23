import React from 'react';

export function CollegeCrest({ className = 'h-9 w-9', variant = 'dark' }) {
  const shieldFill = variant === 'dark' ? '#183251' : '#0F2137';
  const strokeColor = variant === 'dark' ? '#D0A049' : '#B8862D';
  const innerStroke = variant === 'dark' ? '#F7EFE0' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 40 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 2L5 7.5V20.5C5 30.8 11.4 38.6 20 42C28.6 38.6 35 30.8 35 20.5V7.5L20 2Z"
        fill={shieldFill}
        stroke={strokeColor}
        strokeWidth="2"
      />
      <path
        d="M12.5 16.5C15.5 15.2 18 16.2 20 18C22 16.2 24.5 15.2 27.5 16.5V27.5C24.5 26.2 22 27.2 20 29C18 27.2 15.5 26.2 12.5 27.5V16.5Z"
        stroke={innerStroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line
        x1="20"
        y1="18"
        x2="20"
        y2="29"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      <circle cx="20" cy="11.5" r="2.2" fill={strokeColor} />
    </svg>
  );
}
