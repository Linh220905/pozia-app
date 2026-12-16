import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { COLORS } from '@/constants/design';

interface PoziaLogoProps {
  size?: number;
  showBackground?: boolean;
}

export function PoziaLogo({ size = 40, showBackground = true }: PoziaLogoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {showBackground && (
        <Rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="16"
          fill={COLORS.darkBg}
          stroke={COLORS.darkBorder}
          strokeWidth="1.5"
        />
      )}

      {/* Minimalist camera viewfinder corner brackets */}
      <Path
        d="M12 21V14C12 12.8954 12.8954 12 14 12H21"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M43 12H50C51.1046 12 52 12.8954 52 14V21"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M52 43V50C52 51.1046 51.1046 52 50 52H43"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M21 52H14C12.8954 52 12 51.1046 12 50V43"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle rose lens indicator dot */}
      <Circle cx="46" cy="18" r="2.2" fill={COLORS.rose} />

      {/* Stylized geometric white "P" */}
      <Path
        d="M25 46V19H34.5C39.1944 19 42.5 22.134 42.5 26.5C42.5 30.866 39.1944 34 34.5 34H25"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
