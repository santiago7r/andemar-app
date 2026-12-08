import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Rect,
  Circle,
  Path,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

export const PANORAMA_PAN = 60;

interface Viewer360LandscapeProps {
  offsetX?: number;
}

export function Viewer360Landscape({ offsetX = 0 }: Viewer360LandscapeProps) {
  return (
    <View style={[styles.container, { transform: [{ translateX: offsetX }] }]}>
      <Svg
        width="100%"
        height="100%"
        // El dibujo del diseño ocupa 0–390; se extiende PAN pt a cada lado para poder deslizar sin bordes vacíos
        viewBox={`${-PANORAMA_PAN} 0 ${390 + PANORAMA_PAN * 2} 844`}
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <LinearGradient id="CieloGrad" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#0F3A34" />
            <Stop offset="0.42" stopColor="#13695F" />
            <Stop offset="0.78" stopColor="#E58B63" />
            <Stop offset="1" stopColor="#F6C48A" />
          </LinearGradient>
          <LinearGradient id="MarGrad" x1="0" y1="548" x2="0" y2="844" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#1B8CA0" />
            <Stop offset="0.4" stopColor="#0E7C90" />
            <Stop offset="1" stopColor="#0A3F4A" />
          </LinearGradient>
        </Defs>

        <Rect x={-PANORAMA_PAN} width={390 + PANORAMA_PAN * 2} height="844" fill="#10352F" />
        <Rect x={-PANORAMA_PAN} width={390 + PANORAMA_PAN * 2} height="560" fill="url(#CieloGrad)" />

        {/* Nubes */}
        <Path d="M-6,226 Q80,217 166,226 Q80,235 -6,226 Z" fill="#FBF8F3" opacity={0.12} />
        <Path d="M246,176 Q310,169 374,176 Q310,183 246,176 Z" fill="#FBF8F3" opacity={0.12} />
        <Path d="M149,440 Q245,431 341,440 Q245,449 149,440 Z" fill="#FBF8F3" opacity={0.12} />
        <Path d="M8,470 Q60,464 112,470 Q60,476 8,470 Z" fill="#FBF8F3" opacity={0.12} />

        {/* Sol */}
        <Circle cx="215" cy="548" r="64" fill="#D9A441" opacity={0.22} />
        <Circle cx="215" cy="548" r="40" fill="#FFD58A" />

        {/* Mar */}
        <Rect x={-PANORAMA_PAN} y="548" width={390 + PANORAMA_PAN * 2} height="296" fill="url(#MarGrad)" />

        {/* Reflejos de sol */}
        <Rect x="165" y="556" width="100" height="3" rx="1.5" fill="#FFD58A" opacity={0.55} />
        <Rect x="180" y="570" width="70" height="3" rx="1.5" fill="#FFD58A" opacity={0.48} />
        <Rect x="150" y="584" width="120" height="3" rx="1.5" fill="#FFD58A" opacity={0.41} />
        <Rect x="190" y="598" width="50" height="3" rx="1.5" fill="#FFD58A" opacity={0.34} />
        <Rect x="172" y="612" width="86" height="3" rx="1.5" fill="#FFD58A" opacity={0.27} />

        {/* Olas */}
        <Path d="M30,600 q15.0,-6 30.0,0 t30.0,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.32} />
        <Path d="M300,640 q14.0,-6 28.0,0 t28.0,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.32} />
        <Path d="M60,690 q17.5,-6 35.0,0 t35.0,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.32} />
        <Path d="M310,720 q12.0,-6 24.0,0 t24.0,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.32} />

        {/* Silueta de selva */}
        {/* Extensiones fuera del marco: la selva sigue a los lados */}
        <Path d="M-60,440 C-40,432 -20,428 0,430 L0,548 L-60,548 Z" fill="#0C2E28" />
        <Path d="M450,512 C430,504 410,500 390,500 L390,548 L450,548 Z" fill="#0C2E28" />
        <Path d="M0,430 C40,420 70,440 96,470 C120,495 140,520 170,548 L0,548 Z" fill="#0C2E28" />
        <Path d="M-60,478 C-40,472 -20,468 0,470 L0,548 L-60,548 Z" fill="#143F36" />
        <Path d="M0,470 C30,462 54,476 80,500 C100,520 120,536 150,548 L0,548 Z" fill="#143F36" />
        <Path d="M390,500 C350,486 322,500 296,520 C280,534 270,542 258,548 L390,548 Z" fill="#0C2E28" />
        <Path d="M300,548 C310,510 330,498 352,504 C372,510 382,530 390,548 Z" fill="#143F36" />

        {/* Palmeras */}
        <Path d="M34,470 q4,-50.0 0,-100" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M34,370 q-13.0,-2 -26,12" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M34,370 q13.0,-2 26,12" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M34,370 q-9.0,-22 -18,-8" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M34,370 q9.0,-22 18,-8" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />

        <Path d="M62,470 q4,-35.0 0,-70" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M62,400 q-13.0,-2 -26,12" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M62,400 q13.0,-2 26,12" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />

        <Path d="M350,504 q4,-30.0 0,-60" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M350,444 q-13.0,-2 -26,12" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
        <Path d="M350,444 q13.0,-2 26,12" fill="none" stroke="#071C18" strokeWidth="3" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

export default Viewer360Landscape;
