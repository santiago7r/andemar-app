import React from 'react';
import Svg, { Rect, Circle, Path } from 'react-native-svg';
import { TourCategory } from '../lib/types';
import { View, ViewStyle } from 'react-native';

interface TourCoverIllustrationProps {
  category: TourCategory;
  width?: number | string;
  height?: number | string;
  style?: ViewStyle;
  // wide: portada de la tarjeta destacada (340×140); thumb: miniatura cuadrada (80×80).
  // Son los dibujos propios de design/app/05-inicio.svg; donde el diseño no trae uno se usa el general.
  // hero: portada del detalle (390×296, A6); mini: miniatura de la tarjeta 360° del detalle (96×60).
  variant?: 'default' | 'wide' | 'thumb' | 'hero' | 'mini';
}

// Dibujos de design/app/05-inicio.svg en sus coordenadas originales (de ahí el viewBox desplazado)
function DesignArt({
  viewBox,
  sky,
  align = 'xMidYMid',
  children,
}: {
  viewBox: string;
  sky: string;
  // xMidYMax: si la portada queda más baja que el diseño, se recorta el cielo y no la orilla
  align?: 'xMidYMid' | 'xMidYMax';
  children: React.ReactNode;
}) {
  const [x, y, w, h] = viewBox.split(' ').map(Number);
  return (
    <Svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio={`${align} slice`}>
      <Rect x={x} y={y} width={w} height={h} fill={sky} />
      {children}
    </Svg>
  );
}

export function TourCoverIllustration({
  category,
  width = '100%',
  height = '100%',
  style,
  variant = 'default',
}: TourCoverIllustrationProps) {
  const frame = [{ width: width as any, height: height as any, overflow: 'hidden' as const }, style];

  if (variant === 'wide' && category === 'playa') {
    return (
      <View style={frame}>
        <DesignArt viewBox="25 255 340 140" sky="#D6ECEF">
          <Circle cx="269.8" cy="297" r="28" fill="#D9A441" opacity={0.28} />
          <Circle cx="269.8" cy="297" r="16.8" fill="#D9A441" />
          <Path d="M 25 353 C 52.2 327.8 79.4 316.6 106.6 319.4 C 133.8 322.2 147.4 305.4 178 302.6 C 208.6 299.8 229 325 263 339 L 263 355.8 L 25 355.8 Z" fill="#1B4D3E" />
          <Rect x="25" y="339" width="340" height="56" fill="#0E7C90" />
          <Path d="M59,355.8 q13.6,-4.2 27.2,0 t27.2,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M167.8,364.2 q17,-4.2 34,0 t34,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M263,351.6 q11.9,-4.2 23.8,0 t23.8,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M 25 381 C 93 372.6 147.4 385.2 215.4 378.2 C 283.4 371.2 331 381 365 375.4 L 365 395 L 25 395 Z" fill="#EAD5A2" />
        </DesignArt>
      </View>
    );
  }

  if (variant === 'hero' && category === 'playa') {
    return (
      <View style={frame}>
        <DesignArt viewBox="0 0 390 296" sky="#D6ECEF" align="xMidYMax">
          <Circle cx="319.8" cy="162.8" r="59.2" fill="#D9A441" opacity={0.28} />
          <Circle cx="319.8" cy="162.8" r="35.52" fill="#D9A441" />
          <Path d="M 0 207.2 C 31.2 153.92 62.4 130.24 93.6 136.16 C 124.8 142.08 140.4 106.56 175.5 100.64 C 210.6 94.72 234 148 273 177.6 L 273 213.12 L 0 213.12 Z" fill="#1B4D3E" />
          <Rect x="0" y="177.6" width="390" height="118.4" fill="#0E7C90" />
          <Path d="M39,213.12 q15.6,-8.88 31.2,0 t31.2,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M163.8,230.88 q19.5,-8.88 39,0 t39,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M273,204.24 q13.65,-8.88 27.3,0 t27.3,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M 0 266.4 C 78 248.64 140.4 275.28 218.4 260.48 C 296.4 245.68 351 266.4 390 254.56 L 390 296 L 0 296 Z" fill="#EAD5A2" />
        </DesignArt>
      </View>
    );
  }

  if (variant === 'mini' && category === 'playa') {
    return (
      <View style={frame}>
        <DesignArt viewBox="34 638 96 60" sky="#D6ECEF">
          <Circle cx="103.12" cy="656" r="12" fill="#D9A441" opacity={0.28} />
          <Circle cx="103.12" cy="656" r="7.2" fill="#D9A441" />
          <Path d="M 34 680 C 41.68 669.2 49.36 664.4 57.04 665.6 C 64.72 666.8 68.56 659.6 77.2 658.4 C 85.84 657.2 91.6 668 101.2 674 L 101.2 681.2 L 34 681.2 Z" fill="#1B4D3E" />
          <Rect x="34" y="674" width="96" height="24" fill="#0E7C90" />
          <Path d="M43.6,681.2 q3.84,-1.8 7.68,0 t7.68,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M74.32,684.8 q4.8,-1.8 9.6,0 t9.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M101.2,679.4 q3.36,-1.8 6.72,0 t6.72,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M 34 692 C 53.2 688.4 68.56 693.8 87.76 690.8 C 106.96 687.8 120.4 692 130 689.6 L 130 698 L 34 698 Z" fill="#EAD5A2" />
        </DesignArt>
      </View>
    );
  }

  if (variant === 'thumb' && category === 'montana') {
    return (
      <View style={frame}>
        <DesignArt viewBox="36 527 80 80" sky="#E6EFE3">
          <Circle cx="100" cy="547.8" r="16" fill="#D9A441" opacity={0.28} />
          <Circle cx="100" cy="547.8" r="9.6" fill="#D9A441" />
          <Path d="M 36 573.4 C 45.6 560.6 53.6 557.4 63.2 563.8 C 71.2 568.6 76 552.6 85.6 554.2 C 95.2 555.8 101.6 565.4 116 560.6 L 116 607 L 36 607 Z" fill="#8DB8A4" />
          <Path d="M 36 586.2 C 48 575 58.4 572.6 68 578.2 C 77.6 583.8 85.6 568.6 96.8 571.8 C 104.8 574.2 111.2 578.2 116 576.6 L 116 607 L 36 607 Z" fill="#2E6B59" />
          <Path d="M 52 599 L 52 571.8" fill="none" stroke="#D8CBA6" strokeWidth="2" strokeLinecap="round" />
          <Path d="M 50.4 573.4 Q 52 567.8 53.6 573.4 Z" fill="#1B4D3E" />
          <Path d="M 60 600.6 L 60 563.8" fill="none" stroke="#D8CBA6" strokeWidth="2" strokeLinecap="round" />
          <Path d="M 58.4 565.4 Q 60 559.8 61.6 565.4 Z" fill="#1B4D3E" />
          <Path d="M 69.6 599 L 69.6 575" fill="none" stroke="#D8CBA6" strokeWidth="2" strokeLinecap="round" />
          <Path d="M 68 576.6 Q 69.6 571 71.2 576.6 Z" fill="#1B4D3E" />
          <Path d="M 36 597.4 C 52 589.4 63.2 594.2 76 592.6 C 90.4 591 101.6 584.6 116 591 L 116 607 L 36 607 Z" fill="#1B4D3E" />
        </DesignArt>
      </View>
    );
  }

  if (variant === 'thumb' && category === 'isla') {
    return (
      <View style={frame}>
        <DesignArt viewBox="36 645 80 80" sky="#FFE3D4">
          <Circle cx="52" cy="669" r="16" fill="#FF6B4A" opacity={0.22} />
          <Circle cx="52" cy="669" r="9.6" fill="#FF6B4A" />
          <Rect x="36" y="689.8" width="80" height="11.2" fill="#7CCAD5" />
          <Rect x="36" y="701" width="80" height="24" fill="#3AA3B5" />
          <Path d="M 40.8 696.2 C 44 691.4 50.4 691.4 55.2 696.2 Z" fill="#2E6B59" />
          <Path d="M 68 697 C 72.8 689.8 79.2 687.4 85.6 687.4 C 93.6 687.4 100 691.4 105.6 697 Z" fill="#1B4D3E" />
          <Path d="M 85.6 687.4 Q 88 677 91.2 670.6" fill="none" stroke="#1B4D3E" strokeWidth="2" strokeLinecap="round" />
          <Path d="M 91.2 670.6 Q 85.6 663.4 80 669 Q 85.6 667.4 91.2 670.6 Z" fill="#1B4D3E" />
          <Path d="M 91.2 670.6 Q 96.8 663.4 102.4 669 Q 96.8 667.4 91.2 670.6 Z" fill="#1B4D3E" />
          <Path d="M 91.2 670.6 Q 90.4 662.6 93.6 657.8 Q 94.4 664.2 91.2 670.6 Z" fill="#1B4D3E" />
          <Path d="M 91.2 670.6 Q 84 670.6 81.6 677 Q 86.4 673 91.2 670.6 Z" fill="#1B4D3E" />
          <Path d="M 91.2 670.6 Q 98.4 670.6 100.8 677 Q 96 673 91.2 670.6 Z" fill="#1B4D3E" />
          <Path d="M42.4,707.4 q3.2,-2.4 6.4,0 t6.4,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M76,713.8 q4,-2.4 8,0 t8,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M95.2,705.8 q2.8,-2.4 5.6,0 t5.6,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
        </DesignArt>
      </View>
    );
  }

  if (category === 'isla') {
    return (
      <View style={[{ width: width as any, height: height as any, overflow: 'hidden' }, style]}>
        <Svg viewBox="0 0 384 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <Rect width="384" height="220" fill="#FFE3D4" />
          <Circle cx="76.8" cy="66" r="44" fill="#FF6B4A" opacity={0.22} />
          <Circle cx="76.8" cy="66" r="26.4" fill="#FF6B4A" />
          <Rect x="0" y="123.2" width="384" height="30.8" fill="#7CCAD5" />
          <Rect x="0" y="154" width="384" height="66" fill="#3AA3B5" />
          <Path d="M 23 140.8 C 38.4 127.6 69.1 127.6 92.1 140.8 Z" fill="#2E6B59" />
          <Path d="M 153.6 143 C 176.6 123.2 207.3 116.6 238 116.6 C 276.4 116.6 307.2 127.6 334 143 Z" fill="#1B4D3E" />
          <Path d="M 238 116.6 Q 249.6 88 264.9 70.4" fill="none" stroke="#1B4D3E" strokeWidth="4.6" strokeLinecap="round" />
          <Path d="M 264.9 70.4 Q 238 50.6 211.2 66 Q 238 61.6 264.9 70.4 Z" fill="#1B4D3E" />
          <Path d="M 264.9 70.4 Q 291.8 50.6 318.7 66 Q 291.8 61.6 264.9 70.4 Z" fill="#1B4D3E" />
          <Path d="M 264.9 70.4 Q 261 48.4 276.4 35.2 Q 280.3 52.8 264.9 70.4 Z" fill="#1B4D3E" />
          <Path d="M 264.9 70.4 Q 230.4 70.4 218.8 88 Q 241.9 77 264.9 70.4 Z" fill="#1B4D3E" />
          <Path d="M 264.9 70.4 Q 299.5 70.4 311 88 Q 288 77 264.9 70.4 Z" fill="#1B4D3E" />
          <Path d="M30.7,171.6 q15.3,-6.6 30.7,0 t30.7,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M192,189.2 q19.2,-6.6 38.4,0 t38.4,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
          <Path d="M284,167.2 q13.4,-6.6 26.8,0 t26.8,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
        </Svg>
      </View>
    );
  }

  if (category === 'montana') {
    return (
      <View style={[{ width: width as any, height: height as any, overflow: 'hidden' }, style]}>
        <Svg viewBox="0 0 384 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <Rect width="384" height="220" fill="#E6EFE3" />
          <Circle cx="283.2" cy="57.2" r="44" fill="#D9A441" opacity={0.28} />
          <Circle cx="283.2" cy="57.2" r="26.4" fill="#D9A441" />
          <Path d="M -24 127.6 C 22 92.4 60.4 83.6 106.5 101.2 C 144.9 114.4 168 70.4 214 74.8 C 260.1 79.2 290.8 105.6 360 92.4 L 360 220 L -24 220 Z" fill="#8DB8A4" />
          <Path d="M -24 162.8 C 33.6 132 83.5 125.4 129.6 140.8 C 175.6 156.2 214 114.4 267.8 123.2 C 306.2 129.8 336.9 140.8 360 136.4 L 360 220 L -24 220 Z" fill="#2E6B59" />
          <Path d="M 52.8 198 L 52.8 123.2" fill="none" stroke="#D8CBA6" strokeWidth="3" strokeLinecap="round" />
          <Path d="M 45.1 127.6 Q 52.8 112.2 60.4 127.6 Z" fill="#1B4D3E" />
          <Path d="M 91.2 202.4 L 91.2 101.2" fill="none" stroke="#D8CBA6" strokeWidth="3" strokeLinecap="round" />
          <Path d="M 83.5 105.6 Q 91.2 90.2 98.8 105.6 Z" fill="#1B4D3E" />
          <Path d="M 137.2 198 L 137.2 132" fill="none" stroke="#D8CBA6" strokeWidth="3" strokeLinecap="round" />
          <Path d="M 129.6 136.4 Q 137.2 121 144.9 136.4 Z" fill="#1B4D3E" />
          <Path d="M -24 193.6 C 52.8 171.6 106.5 184.8 168 180.4 C 237.1 176 290.8 158.4 360 176 L 360 220 L -24 220 Z" fill="#1B4D3E" />
        </Svg>
      </View>
    );
  }

  // Default: Playa
  return (
    <View style={[{ width: width as any, height: height as any, overflow: 'hidden' }, style]}>
      <Svg viewBox="0 0 384 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <Rect width="384" height="220" fill="#D6ECEF" />
        <Circle cx="276.4" cy="66" r="44" fill="#D9A441" opacity={0.28} />
        <Circle cx="276.4" cy="66" r="26.4" fill="#D9A441" />
        <Path d="M 0 154 C 30.7 114.4 61.4 96.8 92.1 101.2 C 122.8 105.6 138.2 79.2 172.8 74.8 C 207.3 70.4 230.4 110 268.8 132 L 268.8 158.4 L 0 158.4 Z" fill="#1B4D3E" />
        <Rect x="0" y="132" width="384" height="88" fill="#0E7C90" />
        <Path d="M38.4,158.4 q15.3,-6.6 30.7,0 t30.7,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
        <Path d="M161.2,171.6 q19.2,-6.6 38.4,0 t38.4,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
        <Path d="M268.8,151.8 q13.4,-6.6 26.8,0 t26.8,0" fill="none" stroke="#FBF8F3" strokeWidth="2" strokeLinecap="round" opacity={0.5} />
        <Path d="M 0 198 C 76.8 184.8 138.2 204.6 215 193.6 C 291.8 182.6 345.6 198 384 189.2 L 384 220 L 0 220 Z" fill="#EAD5A2" />
      </Svg>
    </View>
  );
}

export default TourCoverIllustration;
