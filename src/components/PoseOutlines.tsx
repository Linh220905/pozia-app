import React from 'react';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
export type OutlineKey =
  | 'solo-angle-45'
  | 'solo-wall-lean'
  | 'solo-walk-stride'
  | 'solo-hand-pocket'
  | 'cafe-seated-lean'
  | 'cafe-cup-sip'
  | 'cafe-window-gaze'
  | 'couple-side-embrace'
  | 'couple-forehead-touch'
  | 'couple-walk-hand'
  | 'travel-look-back'
  | 'travel-wide-horizon'
  | 'travel-steps-sit'
  | 'mirror-phone-high'
  | 'mirror-hip-tilt'
  | 'mirror-casual-crouch';

interface PoseOutlineProps {
  outlineKey: OutlineKey;
  color?: string;
  strokeWidth?: number;
  width?: number;
  height?: number;
}

export function PoseOutline({
  outlineKey,
  color = '#FFFFFF',
  strokeWidth = 2.4,
  width = 160,
  height = 256,
}: PoseOutlineProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Svg width={width} height={height} viewBox="0 0 200 320" fill="none">
      {outlineKey === 'solo-angle-45' && (
        <G>
          {/* Head slightly angled */}
          <Circle cx="102" cy="52" r="18" {...common} />
          {/* Neck & 45deg shoulders */}
          <Line x1="100" y1="70" x2="98" y2="84" {...common} />
          <Path d="M68 94 Q98 82 128 98" {...common} />
          {/* Torso angled */}
          <Path d="M72 95 L78 166 L116 170 L124 98" {...common} />
          {/* Left arm relaxed */}
          <Path d="M68 94 L56 142 L68 182" {...common} />
          {/* Right arm hand on hip */}
          <Path d="M128 98 L142 136 L116 162" {...common} />
          {/* Weight on back leg, front knee soft */}
          <Path d="M80 168 L74 232 L70 292" {...common} />
          <Path d="M114 170 L126 228 L112 290" {...common} />
        </G>
      )}

      {outlineKey === 'solo-wall-lean' && (
        <G>
          {/* Subtle wall line */}
          <Line x1="48" y1="32" x2="48" y2="296" stroke={color} strokeWidth={1.2} strokeDasharray="5 5" opacity={0.45} />
          <Circle cx="86" cy="54" r="18" {...common} />
          <Line x1="82" y1="72" x2="78" y2="86" {...common} />
          <Path d="M56 92 Q80 84 114 96" {...common} />
          <Path d="M58 93 L64 168 L104 170 L112 96" {...common} />
          {/* Leaning arm */}
          <Path d="M56 92 L52 140 L58 176" {...common} />
          {/* Free hand near pocket */}
          <Path d="M114 96 L124 140 L106 168" {...common} />
          {/* Crossed ankles */}
          <Path d="M68 168 L72 232 L82 292" {...common} />
          <Path d="M100 170 L114 226 L74 288" {...common} />
        </G>
      )}

      {outlineKey === 'solo-walk-stride' && (
        <G>
          <Circle cx="104" cy="48" r="17" {...common} />
          <Line x1="103" y1="65" x2="101" y2="80" {...common} />
          <Path d="M70 90 Q100 78 132 92" {...common} />
          <Path d="M73 91 L82 162 L118 164 L128 92" {...common} />
          {/* Swinging arms */}
          <Path d="M70 90 L52 134 L62 172" {...common} />
          <Path d="M132 92 L148 132 L138 168" {...common} />
          {/* Walking stride */}
          <Path d="M84 164 L66 226 L54 290" {...common} />
          <Path d="M116 164 L134 224 L148 288" {...common} />
        </G>
      )}

      {outlineKey === 'solo-hand-pocket' && (
        <G>
          <Circle cx="98" cy="50" r="18" {...common} />
          <Line x1="99" y1="68" x2="99" y2="84" {...common} />
          <Path d="M66 94 Q99 82 132 94" {...common} />
          <Path d="M70 94 L76 168 L122 168 L128 94" {...common} />
          {/* Hand in pocket */}
          <Path d="M66 94 L54 134 L76 162" {...common} />
          {/* Relaxed right arm */}
          <Path d="M132 94 L142 146 L136 190" {...common} />
          {/* Relaxed stance */}
          <Path d="M80 168 L78 232 L76 292" {...common} />
          <Path d="M118 168 L124 232 L128 292" {...common} />
        </G>
      )}

      {outlineKey === 'cafe-seated-lean' && (
        <G>
          {/* Table surface */}
          <Line x1="32" y1="224" x2="168" y2="224" stroke={color} strokeWidth={1.6} opacity={0.5} />
          <Circle cx="106" cy="76" r="19" {...common} />
          <Line x1="103" y1="95" x2="98" y2="112" {...common} />
          <Path d="M64 122 Q98 108 132 122" {...common} />
          <Path d="M68 122 L76 202 L124 202 L130 122" {...common} />
          {/* Forearms resting on table */}
          <Path d="M64 122 L52 174 L86 218" {...common} />
          <Path d="M132 122 L146 174 L112 218" {...common} />
          {/* Cup */}
          <Rect x="94" y="204" width="18" height="20" rx="4" {...common} />
        </G>
      )}

      {outlineKey === 'cafe-cup-sip' && (
        <G>
          <Line x1="36" y1="242" x2="164" y2="242" stroke={color} strokeWidth={1.4} opacity={0.45} />
          <Circle cx="100" cy="78" r="20" {...common} />
          <Line x1="100" y1="98" x2="100" y2="114" {...common} />
          <Path d="M62 126 Q100 112 138 126" {...common} />
          <Path d="M66 126 L74 220 L126 220 L134 126" {...common} />
          {/* Arms lifting cup near chin */}
          <Path d="M62 126 L56 172 L90 144" {...common} />
          <Path d="M138 126 L144 172 L110 144" {...common} />
          {/* Cup */}
          <Rect x="90" y="130" width="20" height="22" rx="4" {...common} />
        </G>
      )}

      {outlineKey === 'cafe-window-gaze' && (
        <G>
          {/* Window frame */}
          <Rect x="148" y="42" width="28" height="170" rx="4" stroke={color} strokeWidth={1.3} opacity={0.4} />
          <Circle cx="94" cy="76" r="19" {...common} />
          <Line x1="92" y1="95" x2="90" y2="112" {...common} />
          <Path d="M56 122 Q90 108 122 124" {...common} />
          <Path d="M60 122 L66 212 L118 212 L120 124" {...common} />
          {/* Hand gently under cheek */}
          <Path d="M122 124 L132 162 L106 102" {...common} />
          <Path d="M56 122 L48 176 L72 212" {...common} />
          <Line x1="36" y1="224" x2="152" y2="224" stroke={color} strokeWidth={1.5} opacity={0.5} />
        </G>
      )}

      {outlineKey === 'couple-side-embrace' && (
        <G>
          {/* Person A (Left) */}
          <Circle cx="76" cy="58" r="16" {...common} />
          <Path d="M50 96 Q76 86 100 96" {...common} />
          <Path d="M52 96 L56 168 L94 168 L98 96" {...common} />
          <Path d="M50 96 L42 146 L48 186" {...common} />
          <Path d="M58 168 L56 232 L54 290" {...common} />
          <Path d="M90 168 L92 232 L90 290" {...common} />

          {/* Person B (Right, slightly closer) */}
          <Circle cx="122" cy="64" r="15.5" {...common} />
          <Path d="M98 100 Q122 90 148 102" {...common} />
          <Path d="M100 100 L102 170 L142 170 L146 102" {...common} />
          {/* Embrace arm */}
          <Path d="M100 100 L80 128" {...common} />
          <Path d="M148 102 L154 148 L142 184" {...common} />
          <Path d="M106 170 L106 232 L104 290" {...common} />
          <Path d="M138 170 L142 232 L144 290" {...common} />
        </G>
      )}

      {outlineKey === 'couple-forehead-touch' && (
        <G>
          {/* Left profile */}
          <Circle cx="78" cy="84" r="19" {...common} />
          <Path d="M46 130 Q74 118 94 134" {...common} />
          <Path d="M48 130 L52 226 L94 226 L94 134" {...common} />
          <Path d="M94 134 L112 114" {...common} />

          {/* Right profile */}
          <Circle cx="120" cy="86" r="18.5" {...common} />
          <Path d="M104 134 Q124 118 152 130" {...common} />
          <Path d="M104 134 L104 226 L146 226 L150 130" {...common} />
          <Path d="M104 134 L86 116" {...common} />
        </G>
      )}

      {outlineKey === 'couple-walk-hand' && (
        <G>
          {/* Left */}
          <Circle cx="68" cy="58" r="15" {...common} />
          <Path d="M44 94 Q68 84 90 94" {...common} />
          <Path d="M46 94 L50 164 L86 164 L88 94" {...common} />
          <Path d="M44 94 L34 140 L40 176" {...common} />
          <Path d="M52 164 L44 228 L38 288" {...common} />
          <Path d="M82 164 L88 228 L92 288" {...common} />

          {/* Right */}
          <Circle cx="132" cy="62" r="14.5" {...common} />
          <Path d="M110 98 Q132 88 156 98" {...common} />
          <Path d="M112 98 L114 166 L150 166 L154 98" {...common} />
          <Path d="M156 98 L166 142 L158 178" {...common} />
          <Path d="M118 166 L112 228 L108 288" {...common} />
          <Path d="M146 166 L154 228 L162 288" {...common} />

          {/* Linked hands in center */}
          <Path d="M90 94 L100 144 L110 98" {...common} />
          <Circle cx="100" cy="146" r="4" {...common} />
        </G>
      )}

      {outlineKey === 'travel-look-back' && (
        <G>
          {/* Turned head glancing back */}
          <Circle cx="94" cy="52" r="17.5" {...common} />
          <Path d="M98 46 L108 50" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
          <Line x1="98" y1="70" x2="100" y2="84" {...common} />
          <Path d="M68 94 Q100 84 132 96" {...common} />
          <Path d="M72 94 L78 168 L122 168 L128 96" {...common} />
          <Path d="M68 94 L58 142 L64 182" {...common} />
          <Path d="M132 96 L142 138 L130 176" {...common} />
          <Path d="M82 168 L78 232 L72 292" {...common} />
          <Path d="M118 168 L124 228 L130 292" {...common} />
        </G>
      )}

      {outlineKey === 'travel-wide-horizon' && (
        <G>
          <Line x1="20" y1="240" x2="180" y2="240" stroke={color} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.4} />
          <Circle cx="100" cy="54" r="17" {...common} />
          <Line x1="100" y1="71" x2="100" y2="86" {...common} />
          <Path d="M68 96 Q100 86 132 96" {...common} />
          <Path d="M72 96 L78 168 L122 168 L128 96" {...common} />
          {/* Open breeze arms */}
          <Path d="M68 96 L38 118 L24 102" {...common} />
          <Path d="M132 96 L162 118 L176 102" {...common} />
          <Path d="M82 168 L76 232 L72 292" {...common} />
          <Path d="M118 168 L124 232 L128 292" {...common} />
        </G>
      )}

      {outlineKey === 'travel-steps-sit' && (
        <G>
          {/* Steps lines */}
          <Line x1="26" y1="210" x2="174" y2="210" stroke={color} strokeWidth={1.3} opacity={0.4} />
          <Line x1="26" y1="254" x2="174" y2="254" stroke={color} strokeWidth={1.3} opacity={0.4} />
          <Circle cx="108" cy="74" r="17" {...common} />
          <Path d="M76 112 Q106 100 132 114" {...common} />
          <Path d="M78 112 L74 184 L120 186 L128 114" {...common} />
          {/* Supporting hand behind */}
          <Path d="M132 114 L146 164 L138 206" {...common} />
          {/* Resting arm on knee */}
          <Path d="M76 112 L58 158 L78 194" {...common} />
          {/* Angled seated legs */}
          <Path d="M76 184 L54 226 L68 286" {...common} />
          <Path d="M118 186 L102 224 L132 288" {...common} />
        </G>
      )}

      {outlineKey === 'mirror-phone-high' && (
        <G>
          {/* Mirror frame */}
          <Rect x="24" y="20" width="152" height="280" rx="14" stroke={color} strokeWidth={1.2} strokeDasharray="6 6" opacity={0.35} />
          <Circle cx="100" cy="60" r="17" {...common} />
          <Path d="M68 98 Q100 88 132 100" {...common} />
          <Path d="M72 98 L76 172 L122 174 L128 100" {...common} />
          {/* Hand holding phone near collarbone */}
          <Path d="M132 100 L146 128 L120 112" {...common} />
          <Rect x="108" y="88" width="18" height="30" rx="3" {...common} />
          {/* Free arm & hip tilt */}
          <Path d="M68 98 L56 146 L72 174" {...common} />
          <Path d="M80 172 L72 232 L66 290" {...common} />
          <Path d="M118 174 L130 230 L122 290" {...common} />
        </G>
      )}

      {outlineKey === 'mirror-hip-tilt' && (
        <G>
          <Rect x="24" y="20" width="152" height="280" rx="14" stroke={color} strokeWidth={1.2} strokeDasharray="6 6" opacity={0.35} />
          <Circle cx="96" cy="58" r="17" {...common} />
          <Path d="M64 96 Q96 86 128 98" {...common} />
          <Path d="M68 96 L78 170 L126 168 L124 98" {...common} />
          {/* Phone held lower chest */}
          <Path d="M64 96 L56 134 L88 128" {...common} />
          <Rect x="86" y="108" width="18" height="30" rx="3" {...common} />
          {/* Hand on hip */}
          <Path d="M128 98 L142 134 L124 164" {...common} />
          <Path d="M82 170 L78 232 L78 290" {...common} />
          <Path d="M122 168 L136 226 L124 290" {...common} />
        </G>
      )}

      {outlineKey === 'mirror-casual-crouch' && (
        <G>
          <Rect x="24" y="20" width="152" height="280" rx="14" stroke={color} strokeWidth={1.2} strokeDasharray="6 6" opacity={0.35} />
          <Circle cx="102" cy="96" r="17" {...common} />
          <Path d="M70 134 Q102 122 132 136" {...common} />
          <Path d="M74 134 L78 202 L124 202 L128 136" {...common} />
          {/* Phone hand */}
          <Path d="M70 134 L62 166 L90 156" {...common} />
          <Rect x="88" y="138" width="18" height="28" rx="3" {...common} />
          {/* Elbow on raised knee */}
          <Path d="M132 136 L142 172 L134 196" {...common} />
          {/* Crouch legs */}
          <Path d="M80 202 L58 242 L78 286" {...common} />
          <Path d="M122 202 L144 196 L128 286" {...common} />
        </G>
      )}
    </Svg>
  );
}

export function BeforeAfterPoseSvg({
  variant,
  color = '#FFFFFF',
  width = 130,
  height = 210,
}: {
  variant: 'before' | 'after';
  color?: string;
  width?: number;
  height?: number;
}) {
  const common = {
    stroke: color,
    strokeWidth: 2.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Svg width={width} height={height} viewBox="0 0 160 260" fill="none">
      {variant === 'before' ? (
        <G opacity={0.7}>
          {/* Stiff, straight-on posture */}
          <Circle cx="80" cy="44" r="15" {...common} />
          <Line x1="80" y1="59" x2="80" y2="72" {...common} />
          <Line x1="48" y1="76" x2="112" y2="76" {...common} />
          <Rect x="54" y="76" width="52" height="72" rx="4" {...common} />
          <Line x1="48" y1="76" x2="44" y2="156" {...common} />
          <Line x1="112" y1="76" x2="116" y2="156" {...common} />
          <Line x1="64" y1="148" x2="64" y2="236" {...common} />
          <Line x1="96" y1="148" x2="96" y2="236" {...common} />
        </G>
      ) : (
        <G>
          {/* Relaxed, angled 45deg natural posture */}
          <Circle cx="84" cy="44" r="15" {...common} />
          <Line x1="82" y1="59" x2="80" y2="72" {...common} />
          <Path d="M52 80 Q80 70 108 84" {...common} />
          <Path d="M56 80 L62 144 L96 148 L104 84" {...common} />
          <Path d="M52 80 L42 122 L54 156" {...common} />
          <Path d="M108 84 L120 116 L98 140" {...common} />
          <Path d="M64 144 L60 194 L56 238" {...common} />
          <Path d="M94 148 L104 192 L92 236" {...common} />
        </G>
      )}
    </Svg>
  );
}
