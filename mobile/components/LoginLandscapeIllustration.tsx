import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Paisaje de la pantalla de iniciar sesión (A4), copiado de design/app/04-iniciar-sesion.svg.
// Usa las coordenadas del marco de 390×844 (la barra de estado ocupa 0–47).
export function LoginLandscapeIllustration() {
  const wave = { fill: 'none', stroke: '#FBF8F3', strokeWidth: 2, strokeLinecap: 'round' as const, opacity: 0.4 };
  return (
    <Svg width="100%" height="100%" viewBox="0 0 390 321" preserveAspectRatio="xMidYMax slice">
      <Rect width="390" height="321" fill="#1B4D3E" />
      <Circle cx="304.2" cy="145" r="37.4" fill="#D9A441" opacity={0.16} />
      <Circle cx="304.2" cy="145" r="22" fill="#D9A441" />
      <Path d="M 0 255 C 31.2 210 62.4 170 105.3 185 C 144.3 200 159.9 145 206.7 135 C 253.5 125 276.9 170 315.9 180 C 347.1 187.5 370.5 170 390 165 L 390 265 L 0 265 Z" fill="#2F6F5B" />
      <Path d="M 0 270 C 46.8 225 93.6 210 136.5 227.5 C 183.3 245 222.3 195 269.1 205 C 315.9 215 354.9 235 390 220 L 390 270 L 0 270 Z" fill="#25604D" />
      <Rect x="0" y="250" width="390" height="71" fill="#0E7C90" />
      <Path d="M 0 215 C 27.3 207.5 62.4 220 97.5 237.5 C 113.1 245 124.8 250 132.6 252.5 L 0 252.5 Z" fill="#143F36" />
      <Rect x="273" y="260" width="62.4" height="3" rx="1.5" fill="#D9A441" opacity={0.55} />
      <Rect x="290.55" y="273.75" width="42.9" height="3" rx="1.5" fill="#D9A441" opacity={0.47} />
      <Rect x="261.3" y="287.5" width="78" height="3" rx="1.5" fill="#D9A441" opacity={0.39} />
      <Rect x="296.4" y="301.25" width="27.3" height="3" rx="1.5" fill="#D9A441" opacity={0.31} />
      <Path d="M195,270 q7.8,-4.5 15.6,0 t15.6,0" {...wave} />
      <Path d="M117,295 q9.75,-4.5 19.5,0 t19.5,0" {...wave} />
      <Path d="M273,285 q7.8,-4.5 15.6,0 t15.6,0" {...wave} />
      <Path d="M23.4,305 q8.78,-4.5 17.55,0 t17.55,0" {...wave} />
    </Svg>
  );
}

export default LoginLandscapeIllustration;
