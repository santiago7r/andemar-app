import React from 'react';
import Svg, { Rect, Circle, Path } from 'react-native-svg';
import { TourCategory } from '../lib/types';
import { View, ViewStyle } from 'react-native';

interface TourCoverIllustrationProps {
  category: TourCategory;
  width?: number | string;
  height?: number | string;
  style?: ViewStyle;
}

export function TourCoverIllustration({
  category,
  width = '100%',
  height = '100%',
  style,
}: TourCoverIllustrationProps) {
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
