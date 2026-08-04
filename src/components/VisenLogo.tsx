import React from 'react';

interface VisenLogoProps {
  height?: number;
  className?: string;
}

const VisenLogo: React.FC<VisenLogoProps> = ({ height = 28, className }) => {
  const width = Math.round((height / 28) * 160);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 160 28"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Vista logo"
    >
      <defs>
        <linearGradient id="visen-electric" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2EC7FF" />
          <stop offset="100%" stopColor="#00A8FF" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="160" height="28" rx="8" fill="#0B1D3A" />
      <text
        x="12"
        y="20"
        fontSize="16"
        fontWeight="600"
        fontFamily="Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica Neue, Arial"
        fill="url(#visen-electric)"
      >
        Vista
      </text>
    </svg>
  );
};

export default VisenLogo;
